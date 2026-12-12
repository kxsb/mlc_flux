"""
AUTO008A - Laboratoire des dynamiques de réseau.

API analytique agrégée, sans données individuelles.
Lecture SQLite seule.
"""

import re
import sqlite3

from flask import Blueprint, jsonify, request

from server.mlc_context import get_active_mlc_db_path
from server.analytics import _classify_analytical_transaction

network_dynamics_bp = Blueprint(
    "network_dynamics", __name__
)


def shift_month(month, delta):
    year, number = map(int, month.split("-"))
    index = year * 12 + number - 1 + delta
    return f"{index // 12}-{index % 12 + 1:02d}"


def empty_month(month):
    return {
        "month": month,
        "up": 0.0,
        "pp": 0.0,
        "pu": 0.0,
        "pt": 0.0,
        "up_count": 0,
        "pp_count": 0,
        "users": set(),
        "receiving_pros": set(),
    }


def build_monthly_activity(month_count=12):
    if month_count not in (6, 12, 24):
        raise ValueError("Période autorisée : 6, 12 ou 24 mois.")

    path = get_active_mlc_db_path()

    if not path.is_file():
        raise RuntimeError("Base de données indisponible.")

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

        if not latest or not re.fullmatch(
            r"\d{4}-(0[1-9]|1[0-2])", latest
        ):
            raise RuntimeError("Historique transactionnel absent.")

        # Le dernier mois observé est exclu :
        # il peut être incomplet.
        start = shift_month(latest, -month_count)

        result = {
            shift_month(start, offset):
                empty_month(shift_month(start, offset))
            for offset in range(month_count)
        }

        rows = con.execute("""
            SELECT date, from_label, to_label,
                   amount, type_label
            FROM transactions
            WHERE date >= ?
              AND date < ?
        """, (start + "-01", latest + "-01"))

        for dt, src, dst, raw_amount, typ in rows:
            try:
                amount = float(raw_amount)
            except (ValueError, TypeError):
                continue

            if amount <= 0:
                continue

            month = str(dt or "")[:7]

            if month not in result:
                continue

            src = str(src or "").strip()
            dst = str(dst or "").strip()

            classification = _classify_analytical_transaction({
                "from_label": src,
                "to_label": dst,
                "amount": amount,
                "type_label": typ,
            })

            a = classification["source"]
            b = classification["target"]
            item = result[month]

            if classification["is_activity"]:
                if a == "U" and b == "P":
                    item["up"] += amount
                    item["up_count"] += 1
                    item["users"].add(src)
                    item["receiving_pros"].add(dst[:5])

                elif a == "P" and b == "P":
                    item["pp"] += amount
                    item["pp_count"] += 1

                elif a == "P" and b == "U":
                    item["pu"] += amount

            elif (
                classification["bucket"] == "outflows"
                and a == "P"
                and b == "T"
                and not classification["source_is_operator"]
            ):
                item["pt"] += amount

        series = []

        for month, item in sorted(result.items()):
            series.append({
                "month": month,
                "up": round(item["up"], 2),
                "pp": round(item["pp"], 2),
                "pu": round(item["pu"], 2),
                "pt": round(item["pt"], 2),
                "up_count": item["up_count"],
                "pp_count": item["pp_count"],
                "active_users": len(item["users"]),
                "receiving_pros": len(item["receiving_pros"]),
            })

        return {
            "period": {
                "start": start,
                "end": shift_month(latest, -1),
                "months": month_count,
                "latest_observed_month": latest,
            },
            "series": series,
            "methodology": {
                "source": "transactions",
                "activity": "Paiements numériques U/P",
                "excluded": [
                    "Comptes opérateurs",
                    "Montants nuls ou négatifs",
                    "Dernier mois potentiellement incomplet",
                ],
            },
        }

    finally:
        con.close()


@network_dynamics_bp.get(
    "/api/modules/dynamiques-reseau/monthly"
)
def api_network_monthly():
    try:
        months = int(request.args.get("months", "12"))
        result = build_monthly_activity(months)
    except ValueError as exc:
        return jsonify({
            "status": "error",
            "error": str(exc),
        }), 400
    except (RuntimeError, sqlite3.Error):
        return jsonify({
            "status": "error",
            "error": "Données indisponibles.",
        }), 503

    return jsonify({
        "status": "ok",
        **result,
    })


# AUTO011A : cohortes H1/H2, résultats agrégés uniquement.
from server.services.network_hypotheses import (
    build_hypotheses_summary,
)


@network_dynamics_bp.get(
    "/api/modules/dynamiques-reseau/hypotheses"
)
def api_network_hypotheses():
    try:
        result = build_hypotheses_summary(
            start=request.args.get("start") or None,
            end=request.args.get("end") or None,
        )
    except ValueError as exc:
        return jsonify({
            "status": "error",
            "error": str(exc),
        }), 400
    except (RuntimeError, sqlite3.Error):
        return jsonify({
            "status": "error",
            "error": "Données indisponibles.",
        }), 503

    return jsonify({
        "status": "ok",
        **result,
    })

