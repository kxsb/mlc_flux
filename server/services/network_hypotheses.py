"""AUTO011A — Agrégats exploratoires H1/H2. Lecture seule."""

from collections import defaultdict
from statistics import median
import re
import sqlite3

from server.analytics import (
    _actor_flow_family,
    _is_operator_account_label,
)
from server.mlc_context import get_active_mlc_db_path

BANDS = ("1", "2", "3-4", "5-9", "10-19", "20+")


def shift(month, offset):
    year, m = map(int, month.split("-"))
    index = 12 * year + m - 1 + offset
    return f"{index // 12}-{index % 12 + 1:02d}"


def months(first, last):
    out = []
    while first <= last:
        out.append(first)
        first = shift(first, 1)
    return out


def frequency_band(n):
    if n == 1:
        return "1"
    if n == 2:
        return "2"
    if n <= 4:
        return "3-4"
    if n <= 9:
        return "5-9"
    if n <= 19:
        return "10-19"
    return "20+"


def amount_band(value):
    if value < 25:
        return "<25"
    if value < 75:
        return "25-75"
    if value < 200:
        return "75-200"
    if value < 500:
        return "200-500"
    if value < 1000:
        return "500-1000"
    return ">=1000"


def summary(items, extra=None):
    n = len(items)

    result = {
        "n": n,
        "return_t3_pct": (
            round(
                100 * sum(x["return_t3"] for x in items) / n,
                1,
            ) if n else None
        ),
        "continuous3_pct": (
            round(
                100 * sum(x["continuous3"] for x in items) / n,
                1,
            ) if n else None
        ),
    }

    if extra:
        result["median_" + extra] = (
            round(median(x[extra] for x in items), 2)
            if n else None
        )

    return result


def build_hypotheses_summary(start=None, end=None):

    valid = re.compile(r"^\d{4}-(0[1-9]|1[0-2])$")

    for name, value in (("start", start), ("end", end)):
        if value is not None and not valid.fullmatch(value):
            raise ValueError(
                f"{name} doit être au format YYYY-MM."
            )

    path = get_active_mlc_db_path()

    if not path.is_file():
        raise RuntimeError("Base indisponible.")

    con = sqlite3.connect(
        path.resolve().as_uri() + "?mode=ro",
        uri=True,
        timeout=5,
    )

    try:
        con.execute("PRAGMA query_only=ON")

        row = con.execute("""
            SELECT MAX(substr(date, 1, 7))
            FROM transactions
        """).fetchone()

        latest = row[0] if row else None

        if not latest or not valid.fullmatch(latest):
            raise RuntimeError("Historique invalide.")

        # Exclure le dernier mois observé, puis réserver
        # trois mois complets pour le suivi.
        last_cohort = shift(latest, -4)

        h1_start = start or "2023-01"
        h2_start = max(start or "2023-03", "2023-03")
        cohort_end = end or last_cohort

        if (
            h1_start < "2023-01"
            or cohort_end > last_cohort
            or h1_start > cohort_end
        ):
            raise ValueError(
                f"Cohortes autorisées : 2023-01 à {last_cohort}."
            )

        if h2_start > cohort_end:
            raise ValueError(
                "H2 nécessite une cohorte >= 2023-03."
            )

        # Nomenclature sectorielle existante.
        sectors = {}

        for ref, internal, name in con.execute("""
            SELECT professional_ref,
                   industry_internal_name,
                   industry_name
            FROM professional_enrichment
        """):
            sector = str(internal or name or "").strip()

            if ref and sector:
                sectors[str(ref).strip()] = sector

        # Agrégation mensuelle :
        # professionnels et utilisateurs.
        pros = defaultdict(dict)
        users = defaultdict(dict)

        for dt, src, dst, raw_value in con.execute("""
            SELECT date, from_label, to_label, amount
            FROM transactions
            WHERE date >= '2023-01-01'
              AND date < ?
        """, (latest + "-01",)):

            src = str(src or "").strip()
            dst = str(dst or "").strip()

            if (
                _actor_flow_family(src) != "U"
                or _actor_flow_family(dst) != "P"
            ):
                continue

            match = re.match(r"^P\d{4}", dst)

            if not match or _is_operator_account_label(dst):
                continue

            try:
                value = float(raw_value)
            except (ValueError, TypeError):
                continue

            if value <= 0:
                continue

            month = str(dt or "")[:7]
            p = match.group()

            professional = pros[month].setdefault(
                p, [0, 0.0]
            )
            professional[0] += 1
            professional[1] += value

            user = users[month].setdefault(
                src, [0, set(), set(), 0]
            )
            user[0] += 1
            user[1].add(p)

            if p in sectors:
                user[2].add(sectors[p])
                user[3] += 1

        # H1 : professionnel-mois.
        h1 = []

        for t in months(h1_start, cohort_end):
            for p, (count, volume) in pros.get(t, {}).items():

                follow = [
                    pros.get(
                        shift(t, d), {}
                    ).get(p, [0])[0]
                    for d in (1, 2, 3)
                ]

                h1.append({
                    "frequency": frequency_band(count),
                    "amount_band": amount_band(volume),
                    "volume": volume,
                    "tx": count,
                    "return_t3": follow[-1] > 0,
                    "continuous3": all(follow),
                })

        # H2 : utilisateur et fenêtre de trois mois.
        h2 = []

        for t in months(h2_start, cohort_end):

            history = [
                users.get(shift(t, d), {})
                for d in (-2, -1, 0)
            ]

            participating = set().union(
                *(set(x) for x in history)
            )

            follow = [
                users.get(shift(t, d), {})
                for d in (1, 2, 3)
            ]

            for u in participating:

                known = [
                    x[u] for x in history if u in x
                ]

                count = sum(x[0] for x in known)

                pset = set().union(
                    *(x[1] for x in known)
                )
                sset = set().union(
                    *(x[2] for x in known)
                )

                sector_tx = sum(x[3] for x in known)

                future = [
                    x.get(u, [0])[0]
                    for x in follow
                ]

                h2.append({
                    "frequency": frequency_band(count),
                    "pros": len(pset),
                    "sectors": len(sset),
                    "known_fraction": sector_tx / count,
                    "return_t3": future[-1] > 0,
                    "continuous3": all(future),
                    "future_tx": sum(future),
                })

        # Résultats H1 par fréquence et par volume.
        h1_frequency = [
            {
                "band": b,
                **summary(
                    [x for x in h1 if x["frequency"] == b],
                    extra="volume",
                ),
            }
            for b in BANDS
        ]

        h1_amount = [
            {
                "band": b,
                **summary(
                    [x for x in h1 if x["amount_band"] == b],
                    extra="tx",
                ),
            }
            for b in (
                "<25", "25-75", "75-200",
                "200-500", "500-1000", ">=1000",
            )
        ]

        # Résultats H2 par fréquence et diversité.
        def grouped(key, known_only=False):
            rows = []

            for b in BANDS:
                for group in ("1", "2+"):

                    selected = [
                        x for x in h2
                        if x["frequency"] == b
                        and (
                            not known_only
                            or x["known_fraction"] >= 0.75
                        )
                        and (
                            x[key] == 1
                            if group == "1"
                            else x[key] >= 2
                        )
                    ]

                    rows.append({
                        "band": b,
                        "group": group,
                        **summary(
                            selected, extra="future_tx"
                        ),
                    })

            return rows

        distribution = []

        for label, condition in (
            ("1", lambda n: n == 1),
            ("2", lambda n: n == 2),
            ("3", lambda n: n == 3),
            ("4+", lambda n: n >= 4),
        ):
            distribution.append({
                "number_of_merchants": label,
                **summary(
                    [
                        x for x in h2
                        if condition(x["pros"])
                    ],
                    extra="future_tx",
                ),
            })

        return {
            "period": {
                "h1_start": h1_start,
                "h2_start": h2_start,
                "cohort_end": cohort_end,
                "followup_end": shift(cohort_end, 3),
                "latest_observed_month": latest,
            },
            "h1": {
                "observations": len(h1),
                "frequency": h1_frequency,
                "amount": h1_amount,
            },
            "h2": {
                "observations": len(h2),
                "merchants": grouped("pros"),
                "sectors": grouped("sectors", True),
                "merchant_distribution": distribution,
            },
            "methodology": {
                "purpose": (
                    "Axes A/B/C : tests descriptifs de continuité. "
                    "Pas de score de masse critique."
                ),
                "h1": (
                    "Professionnel actif en t ; retour en t+3 "
                    "et activité chacun des trois mois suivants."
                ),
                "h2": (
                    "Achats de t-2 à t ; activité pendant "
                    "les trois mois suivants."
                ),
                "sectors": (
                    "Au moins 75 % des transactions initiales "
                    "avec secteur connu."
                ),
                "cautions": [
                    "Cohortes chevauchantes et comptes répétés",
                    "Associations descriptives, non causales",
                    "Transactions numériques uniquement",
                    "Continuité observée != masse critique",
                    "Nomenclature sectorielle actuelle",
                ],
            },
        }

    finally:
        con.close()
