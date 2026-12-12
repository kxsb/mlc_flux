/*
 * MLCFlux
 * Vue : Statistiques globales
 * Onglet : Activité économique
 *
 * Extraction STATS-ACTIVITY001A.
 *
 * Ce fichier porte :
 * - les KPI d'activité économique ;
 * - les flux U→P, P→P, P→U et U→U ;
 * - le focus complémentaire sur les comptes particuliers
 *   liés à un dispositif (UD_*) ;
 * - le markup du panneau Activité économique.
 *
 * Les graphiques transversaux restent pour l'instant pilotés
 * depuis app.js / chart.js.
 */


function renderStatsActivityTab(stats) {
  const integerFr = (value) => Number(value || 0).toLocaleString("fr-FR", {
    maximumFractionDigits: 0
  });

  const decimalFr = (value, digits = 2) => Number(value || 0).toLocaleString("fr-FR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });

  const fluxActivite = stats.flux_activite || {};
  const flowDefinitions = [
    {
      key: "U→P",
      title: "Particuliers → professionnels",
      description: "Paiements des particuliers vers les professionnels du réseau."
    },
    {
      key: "P→P",
      title: "Professionnels → professionnels",
      description: "Circulation interprofessionnelle de la Gonette numérique."
    },
    {
      key: "P→U",
      title: "Professionnels → particuliers",
      description: "Paiements ou reversements des professionnels vers des particuliers."
    },
    {
      key: "U→U",
      title: "Particuliers → particuliers",
      description: "Transferts économiques ou monétaires entre particuliers."
    }
  ];

  const activityFlowsHtml = flowDefinitions.map((definition) => {
    const flow = fluxActivite[definition.key] || {};
    return `
      <article class="activity-flow-card">
        <div class="activity-flow-heading">
          <span class="activity-flow-code">${definition.key}</span>
          <h4>${definition.title}</h4>
        </div>
        <p class="activity-flow-description">${definition.description}</p>
        <div class="activity-flow-metrics">
          <div class="activity-flow-metric">
            <span class="activity-flow-metric-label">Transactions</span>
            <strong>${integerFr(flow.nb_transactions)}</strong>
          </div>
          <div class="activity-flow-metric">
            <span class="activity-flow-metric-label">Volume</span>
            <strong>${euro(flow.volume_total || 0)}</strong>
          </div>
          <div class="activity-flow-metric">
            <span class="activity-flow-metric-label">Montant moyen</span>
            <strong>${euro(flow.montant_moyen || 0)}</strong>
          </div>
        </div>
      </article>
    `;
  }).join("");

  return `
    <section class="stats-tab-panel" data-stats-panel="activity">
      <div class="grid activity-kpi-grid activity-kpi-grid--hero">
        <div class="card stat-card-static activity-kpi-card activity-kpi-card--transactions">
          <canvas class="activity-kpi-sparkline" data-activity-kpi-sparkline="transactions" aria-hidden="true"></canvas>
          ${statLabelWithHelp(
            "Transactions économiques",
            "Nombre de transactions retenues dans le périmètre d’activité économique centrale, hors opérations associatives ou techniques."
          )}
          <div class="stat-value">${integerFr(stats.nb_transactions_activite_economique)}</div>
        </div>

        <div class="card stat-card-static activity-kpi-card activity-kpi-card--volume">
          <canvas class="activity-kpi-sparkline" data-activity-kpi-sparkline="volume" aria-hidden="true"></canvas>
          ${statLabelWithHelp(
            "Volume d’activité",
            "Somme des montants des transactions économiques retenues sur la période sélectionnée."
          )}
          <div class="stat-value">${euro(stats.volume_activite_economique || 0)}</div>

        </div>

        <div class="card stat-card-static activity-kpi-card activity-kpi-card--daily-volume">
          <canvas
            class="activity-kpi-sparkline"
            data-activity-kpi-sparkline="daily-volume"
            aria-hidden="true"
          ></canvas>

          ${statLabelWithHelp(
            "Volume moyen par jour",
            "Volume total de l’activité économique rapporté au nombre de jours calendaires couverts par la période sélectionnée."
          )}

          <div class="stat-value">${euro(stats.volume_moyen_par_jour || 0)}</div>
          <div class="stat-subtext">Par jour calendaire en moyenne</div>
        </div>

        <div class="card stat-card-static activity-kpi-card activity-kpi-card--amount">
          <canvas class="activity-kpi-sparkline" data-activity-kpi-sparkline="amount" aria-hidden="true"></canvas>
          ${statLabelWithHelp(
            "Montant moyen par transaction",
            "Volume total de l’activité économique divisé par le nombre de transactions économiques retenues."
          )}
          <div class="stat-value">${euro(stats.montant_moyen_activite || 0)}</div>
        </div>

        <div class="card stat-card-static activity-kpi-card activity-kpi-card--daily">
          <canvas class="activity-kpi-sparkline" data-activity-kpi-sparkline="daily" aria-hidden="true"></canvas>
          ${statLabelWithHelp(
            "Transactions moyennes par jour",
            "Nombre moyen de transactions économiques par jour calendaire couvert par la période d’activité."
          )}
          <div class="stat-value">${decimalFr(stats.moyenne_transactions_par_jour || 0)}</div>
          <div class="stat-subtext">${integerFr(stats.nb_jours_periode_activite || 0)} jours calendaires</div>
        </div>

        <div class="card stat-card-static activity-kpi-card activity-kpi-card--actors">
          <canvas class="activity-kpi-sparkline" data-activity-kpi-sparkline="actors" aria-hidden="true"></canvas>
          ${statLabelWithHelp(
            "Acteurs impliqués",
            "Nombre d’acteurs distincts apparaissant dans l’activité économique centrale sur la période."
          )}
          <div class="stat-value">${integerFr(stats.nb_acteurs_activite || 0)}</div>
          <div class="stat-subtext">
            ${integerFr(stats.nb_acteurs_particuliers || 0)} particuliers ·
            ${integerFr(stats.nb_acteurs_professionnels || 0)} professionnels
          </div>
        </div>
      </div>

      <div id="globalStatsOverviewCharts"></div>

      <section class="card activity-flow-overview">
        <div class="activity-flow-overview-header">
          <h3>Principaux flux de l’activité économique</h3>
          <p>
            Les quatre flux structurants entre particuliers et professionnels.
            Les flux atypiques restent inclus dans le total d’activité mais seront documentés séparément.
          </p>
        </div>
        <div class="activity-flow-grid">
          ${activityFlowsHtml}
        </div>
      </section>

      <div id="activityStatsCharts"></div>
    </section>
  `;
}


function buildDevicePrivateAccountsInsightHtml(stats) {
  const integerFr = (value) => Number(value || 0).toLocaleString("fr-FR", {
    maximumFractionDigits: 0
  });

  const percentageFr = (value) => Number(value || 0).toLocaleString("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });

  const totalTransactions = Number(stats?.nb_transactions_device_private_accounts || 0);

  if (!totalTransactions) {
    return "";
  }

  const activeAccounts = Number(stats?.nb_device_private_accounts_active || 0);
  const totalVolume = Number(stats?.volume_device_private_accounts || 0);
  const activityTransactions = Number(stats?.nb_transactions_device_private_activity || 0);
  const activityVolume = Number(stats?.volume_device_private_activity || 0);
  const operationsTransactions = Number(stats?.nb_transactions_device_private_operations || 0);
  const operationsVolume = Number(stats?.volume_device_private_operations || 0);
  const shareTransactions = Number(stats?.share_device_private_activity_transactions_pct || 0);
  const shareVolume = Number(stats?.share_device_private_activity_volume_pct || 0);

  return `
    <details class="card device-private-accounts-disclosure">
      <summary class="device-private-accounts-disclosure-summary">
        <span class="device-private-accounts-disclosure-kicker">Zoom complémentaire</span>
        <strong>Des comptes particuliers liés à un dispositif ponctuel</strong>
        <span class="device-private-accounts-disclosure-hint">Déplier</span>
      </summary>

      <div class="device-private-accounts-disclosure-body">
        <section class="device-private-accounts-overview">
      <div class="device-private-accounts-header">
        <p class="device-private-accounts-intro">
          Sur cette période, MLCFlux repère des comptes particuliers associés à un usage spécifique ou temporaire.
          Ils participent bien à l’activité économique lorsqu’ils paient des professionnels,
          mais leur logique n’est pas tout à fait celle des particuliers ordinaires.
          Ce focus permet donc de les lire à part, sans les confondre avec la dynamique générale.
        </p>
      </div>

      <details class="device-private-accounts-helper">
        <summary>Comment lire ce focus&nbsp;?</summary>
        <div class="device-private-accounts-helper-content">
          <p>
            Ces comptes apparaissent lorsqu’un événement, un projet ou un dispositif particulier
            mobilise ponctuellement la Gonette numérique. Ils peuvent provoquer un pic de transactions
            sur une période donnée, sans traduire à eux seuls une évolution durable des usages ordinaires.
          </p>
          <p>
            Les paiements vers les professionnels restent comptés dans l’activité économique.
            Les mouvements périphériques — par exemple des opérations liées à la clôture ou au fonctionnement du dispositif —
            sont isolés dans la dernière carte.
          </p>
        </div>
      </details>

      <div class="activity-flow-grid device-private-accounts-grid">
        <article class="activity-flow-card device-private-accounts-card">
          <div class="activity-flow-heading">
            <span class="activity-flow-code">UD</span>
            <h4>Qui est concerné&nbsp;?</h4>
          </div>
          <p class="activity-flow-description">
            Les comptes de dispositif effectivement actifs sur la période sélectionnée.
          </p>
          <div class="activity-flow-metrics">
            <div class="activity-flow-metric">
              <span class="activity-flow-metric-label">Comptes actifs</span>
              <strong>${integerFr(activeAccounts)}</strong>
            </div>
            <div class="activity-flow-metric">
              <span class="activity-flow-metric-label">Transactions</span>
              <strong>${integerFr(totalTransactions)}</strong>
            </div>
            <div class="activity-flow-metric">
              <span class="activity-flow-metric-label">Volume</span>
              <strong>${euro(totalVolume)}</strong>
            </div>
          </div>
        </article>

        <article class="activity-flow-card device-private-accounts-card">
          <div class="activity-flow-heading">
            <span class="activity-flow-code">UD→éco</span>
            <h4>Ce qui nourrit l’activité</h4>
          </div>
          <p class="activity-flow-description">
            Les transactions de ces comptes réellement intégrées à l’activité économique centrale.
          </p>
          <div class="activity-flow-metrics">
            <div class="activity-flow-metric">
              <span class="activity-flow-metric-label">Transactions d’activité</span>
              <strong>${integerFr(activityTransactions)}</strong>
            </div>
            <div class="activity-flow-metric">
              <span class="activity-flow-metric-label">Volume d’activité</span>
              <strong>${euro(activityVolume)}</strong>
            </div>
          </div>
        </article>

        <article class="activity-flow-card device-private-accounts-card">
          <div class="activity-flow-heading">
            <span class="activity-flow-code">Part</span>
            <h4>Leur poids sur la période</h4>
          </div>
          <p class="activity-flow-description">
            La place de ces comptes dans l’ensemble de l’activité économique retenue.
          </p>
          <div class="activity-flow-metrics">
            <div class="activity-flow-metric">
              <span class="activity-flow-metric-label">Part des transactions</span>
              <strong>${percentageFr(shareTransactions)} %</strong>
            </div>
            <div class="activity-flow-metric">
              <span class="activity-flow-metric-label">Part du volume</span>
              <strong>${percentageFr(shareVolume)} %</strong>
            </div>
          </div>
        </article>

        <article class="activity-flow-card device-private-accounts-card">
          <div class="activity-flow-heading">
            <span class="activity-flow-code">Hors éco</span>
            <h4>Mouvements périphériques</h4>
          </div>
          <p class="activity-flow-description">
            Les opérations impliquant ces comptes mais non retenues comme paiements économiques centraux.
          </p>
          <div class="activity-flow-metrics">
            <div class="activity-flow-metric">
              <span class="activity-flow-metric-label">Transactions</span>
              <strong>${integerFr(operationsTransactions)}</strong>
            </div>
            <div class="activity-flow-metric">
              <span class="activity-flow-metric-label">Volume</span>
              <strong>${euro(operationsVolume)}</strong>
            </div>
          </div>
        </article>
      </div>
        </section>
      </div>
    </details>
  `;
}

function mountDevicePrivateAccountsInsight(stats) {
  const html = buildDevicePrivateAccountsInsightHtml(stats);

  document.getElementById("devicePrivateAccountsInsightMount")?.remove();

  if (!html) {
    return;
  }

  const statsPanels = [...document.querySelectorAll(".stats-tab-panel")];

  const activityPanel = statsPanels.find((panel) => {
    const text = String(panel.textContent || "");
    return text.includes("Activité économique");
  });

  const fallbackPanel =
    document.querySelector('[data-stats-panel="activity"]')
    || document.querySelector('[data-stats-tab-panel="activity"]')
    || activityPanel;

  const targetPanel = activityPanel || fallbackPanel;

  if (!targetPanel) {
    console.warn("Bloc comptes particuliers de dispositif : panneau activité introuvable.");
    return;
  }

  const mount = document.createElement("div");
  mount.id = "devicePrivateAccountsInsightMount";
  mount.innerHTML = html;

  // Le bloc est volontairement placé tout en bas de l’onglet Activité économique :
  // il constitue un zoom spécifique, pas un indicateur structurant de premier niveau.
  targetPanel.appendChild(mount);
}


/* ==================================================================
   ACTIVITY-KPI-SPARK001A
   Sparklines de fond des KPI de l'onglet Activité économique.
   Les séries utilisées couvrent directement la période d'analyse active.
   ================================================================== */

let activityKpiSparklineCharts = [];

function destroyStatsActivityKpiSparklines() {
  activityKpiSparklineCharts.forEach((chart) => {
    try {
      chart?.destroy?.();
    } catch (error) {
      console.warn("Impossible de détruire une sparkline KPI.", error);
    }
  });

  activityKpiSparklineCharts = [];
}

function buildActivityKpiMovingAverage(values, windowSize = 7) {
  const source = Array.isArray(values) ? values : [];

  return source.map((_, index) => {
    const start = Math.max(0, index - windowSize + 1);
    const slice = source.slice(start, index + 1);

    const valid = slice
      .map((value) => Number(value))
      .filter(Number.isFinite);

    if (!valid.length) {
      return null;
    }

    return valid.reduce((sum, value) => sum + value, 0) / valid.length;
  });
}

function activityKpiHexToRgba(hex, alpha) {
  const value = String(hex || "").trim();
  const match = /^#([0-9a-f]{6})$/i.exec(value);

  if (!match) {
    return `rgba(59, 130, 246, ${alpha})`;
  }

  const numeric = parseInt(match[1], 16);

  const red = (numeric >> 16) & 255;
  const green = (numeric >> 8) & 255;
  const blue = numeric & 255;

  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

function renderStatsActivityKpiSparklines(charts) {
  destroyStatsActivityKpiSparklines();

  if (typeof Chart !== "function") {
    return;
  }

  const daily = charts?.daily || {};
  const labels = Array.isArray(daily.labels)
    ? daily.labels
    : [];

  if (labels.length < 2) {
    return;
  }

  const transactionValues =
    daily.activity_values
    || daily.payment_values
    || daily.values
    || [];

  const volumeValues =
    daily.activity_amount_values
    || daily.payment_amount_values
    || daily.amount_values
    || [];

  const averageAmountRaw = labels.map((_, index) => {
    const count = Number(transactionValues[index] || 0);
    const amount = Number(volumeValues[index] || 0);

    if (!Number.isFinite(count) || count <= 0) {
      return null;
    }

    return amount / count;
  });

  /*
   * Échelle robuste des sparklines.
   *
   * On ne modifie jamais les données métier :
   * cette transformation concerne uniquement le mini-graphe.
   *
   * 1. lissage par moyenne mobile ;
   * 2. calcul du 95e percentile ;
   * 3. écrêtage visuel des valeurs supérieures.
   *
   * Ainsi, un événement exceptionnel ne réduit pas le reste
   * de la courbe à une ligne quasiment plate.
   */
  const buildRobustVisualSeries = (
    values,
    windowSize = 7,
    percentile = 0.95
  ) => {
    const smoothed = buildActivityKpiMovingAverage(
      values,
      windowSize
    );

    const finite = smoothed
      .filter((value) => Number.isFinite(value))
      .sort((a, b) => a - b);

    if (finite.length < 2) {
      return smoothed;
    }

    const percentileIndex = Math.min(
      finite.length - 1,
      Math.max(
        0,
        Math.floor((finite.length - 1) * percentile)
      )
    );

    const visualCeiling = finite[percentileIndex];

    if (
      !Number.isFinite(visualCeiling)
      || visualCeiling <= 0
    ) {
      return smoothed;
    }

    return smoothed.map((value) => {
      if (!Number.isFinite(value)) {
        return null;
      }

      return Math.min(value, visualCeiling);
    });
  };

  const actorValues =
    daily.actor_values
    || daily.active_actor_values
    || daily.distinct_actor_values
    || [];

  const series = {
    transactions: buildRobustVisualSeries(
      transactionValues,
      7,
      0.95
    ),

    volume: buildRobustVisualSeries(
      volumeValues,
      7,
      0.95
    ),

    "daily-volume": buildRobustVisualSeries(
      volumeValues,
      14,
      0.95
    ),

    amount: buildRobustVisualSeries(
      averageAmountRaw,
      7,
      0.95
    ),

    daily: buildRobustVisualSeries(
      transactionValues,
      14,
      0.95
    ),

    actors: buildRobustVisualSeries(
      actorValues,
      7,
      0.95
    )
  };

  Object.entries(series).forEach(([key, rawValues]) => {
    const canvas = document.querySelector(
      `[data-activity-kpi-sparkline="${key}"]`
    );

    if (!canvas) {
      return;
    }

    const values = Array.isArray(rawValues)
      ? rawValues.map((value) => {
          if (value === null || value === undefined) {
            return null;
          }

          const numeric = Number(value);

          return Number.isFinite(numeric)
            ? numeric
            : null;
        })
      : [];

    const validValues = values.filter(
      (value) => Number.isFinite(value)
    );

    if (validValues.length < 2) {
      canvas.classList.add(
        "activity-kpi-sparkline-empty"
      );
      return;
    }

    canvas.classList.remove(
      "activity-kpi-sparkline-empty"
    );

    const card = canvas.closest(
      ".activity-kpi-card"
    );

    const accent = card
      ? getComputedStyle(card)
          .getPropertyValue("--activity-kpi-accent")
          .trim()
      : "#3b82f6";

    const context = canvas.getContext("2d");

    if (!context) {
      return;
    }

    const gradient = context.createLinearGradient(
      0,
      0,
      0,
      Math.max(canvas.clientHeight, 30)
    );

    gradient.addColorStop(
      0,
      activityKpiHexToRgba(accent, 0.38)
    );

    gradient.addColorStop(
      0.30,
      activityKpiHexToRgba(accent, 0.27)
    );

    gradient.addColorStop(
      0.62,
      activityKpiHexToRgba(accent, 0.13)
    );

    gradient.addColorStop(
      1,
      activityKpiHexToRgba(accent, 0)
    );

    const chart = new Chart(context, {
      type: "line",

      data: {
        labels,

        datasets: [{
          data: values,

          borderColor:
            activityKpiHexToRgba(accent, 0.46),

          backgroundColor: gradient,

          borderWidth: 1.05,

          tension: 0.38,

          pointRadius: 0,
          pointHoverRadius: 0,

          fill: true,
          spanGaps: true
        }]
      },

      options: {
        responsive: true,
        maintainAspectRatio: false,

        animation: false,

        events: [],

        plugins: {
          legend: {
            display: false
          },

          tooltip: {
            enabled: false
          }
        },

        interaction: {
          intersect: false
        },

        layout: {
          padding: {
            top: 2,
            right: 0,
            bottom: 0,
            left: 0
          }
        },

        scales: {
          x: {
            display: false,

            grid: {
              display: false
            },

            border: {
              display: false
            }
          },

          y: {
            display: false,
            beginAtZero: false,
            grace: "6%",

            grid: {
              display: false
            },

            border: {
              display: false
            }
          }
        }
      }
    });

    activityKpiSparklineCharts.push(chart);
  });
}

