/*
 * MLCFlux
 * Vue : Pilotage monétaire
 * Composant : Entrées, sorties & garanties
 *
 * Extraction PILOTAGE-VIEWS001B.
 */

function renderPilotageFlowsTab(context) {
  const {
    flow,
    entryExit,
    guaranteeCoverage,
    reconciliation,
    coverage,
    pilotagePartialMonthNote,
    data,
  } = context;

  return `
      <section class="pilotage-tab-panel hidden" data-pilotage-panel="flows">
        <section class="pilotage-charts-stack">
          <article class="card stats-chart-card stats-chart-card-full pilotage-chart-card">
            ${buildStatsChartHeader({
              chartKey: "pilotageFlowRhythm",
              title: "Rythme des alimentations et des sorties",
              description: "Les entrées apparaissent au-dessus de zéro et les sorties en dessous. Les volumes sont ramenés en équivalent 30 jours afin de comparer les mois complets et les mois partiels.",
              supportsMetricToggle: false
            })}

            <div class="pilotage-chart-frame">
              <canvas id="pilotageFlowRhythmChart"></canvas>
            </div>
          </article>

          <article class="card stats-chart-card stats-chart-card-full pilotage-chart-card">
            ${buildStatsChartHeader({
              chartKey: "pilotageRetention",
              title: "Entrées conservées après sorties des alimentations",
              description: "Chaque barre indique la part nette des Gonettes alimentées qui reste dans le circuit : positive lorsque les alimentations dépassent les sorties, négative lorsque les sorties excèdent les entrées.",
              supportsMetricToggle: false
            })}

            <div class="pilotage-chart-frame pilotage-chart-frame-compact">
              <canvas id="pilotageRetentionChart"></canvas>
            </div>
          </article>

          ${pilotagePartialMonthNote}
        </section>

        <section class="pilotage-dashboard-grid">
          <article class="card pilotage-section-card">
            <div class="pilotage-section-heading">
              <h3>Entrées, sorties et rétention</h3>
              <p>
                Cette lecture qualifie la capacité du circuit à conserver une partie des Gonettes nouvellement alimentées.
              </p>
            </div>

            <div class="pilotage-metric-grid">
              <article class="pilotage-metric-card" data-pilotage-help="outflowInflowRatio">
                <span>Sorties / alimentations</span>
                <strong>${formatPilotagePercent(entryExit.outflow_inflow_ratio)}</strong>
                <small>
                  ${gonettes(flow.outflow_volume || 0)}
                  sortis pour
                  ${gonettes(flow.inflow_volume || 0)}
                  alimentés
                </small>
              </article>

              <article class="pilotage-metric-card" data-pilotage-help="inflowPressure">
                <span>Pression d’alimentation</span>
                <strong>${formatPilotageMultiple(entryExit.inflow_pressure)}</strong>
                <small>
                  ${formatPilotageMultiple(entryExit.annualized_inflow_pressure_indicative)}
                  / an, annualisé indicatif
                </small>
              </article>

              <article class="pilotage-metric-card" data-pilotage-help="outflowPressure">
                <span>Pression de sortie</span>
                <strong>${formatPilotageMultiple(entryExit.outflow_pressure)}</strong>
                <small>
                  ${formatPilotageMultiple(entryExit.annualized_outflow_pressure_indicative)}
                  / an, annualisé indicatif
                </small>
              </article>

              <article class="pilotage-metric-card" data-pilotage-help="netFlowPressure">
                <span>Flux net relatif à la masse moyenne</span>
                <strong>${formatPilotageSignedPercent(entryExit.net_flow_pressure)}</strong>
                <small>
                  Solde net :
                  ${formatPilotageSignedGonettes(flow.net_circuit_flow || 0)}
                </small>
              </article>
            </div>
          </article>

          <article class="card pilotage-section-card">
            <div class="pilotage-section-heading">
              <h3>Garantie et robustesse</h3>
              <p>
                Ces indicateurs donnent une lecture prudente du rapport entre fonds de garantie, masse numérique et reconversions.
              </p>
            </div>

            <div class="pilotage-metric-grid pilotage-robustness-grid">
              <article class="pilotage-metric-card" data-pilotage-help="averageNumericGuaranteeCoverage">
                <span>Couverture moyenne du stock numérique</span>
                <strong>${formatPilotagePercent(guaranteeCoverage.average_numeric_guarantee_coverage_rate)}</strong>
                <small>
                  Fonds de garantie numérique moyen / masse numérique moyenne
                </small>
              </article>

              <article class="pilotage-metric-card" data-pilotage-help="averageDailyOutflow">
                <span>Sorties quotidiennes moyennes</span>
                <strong>${gonettes(coverage.average_daily_outflow || 0)}</strong>
                <small>Reconversions / nombre de jours couverts</small>
              </article>

              <article class="pilotage-metric-card" data-pilotage-help="apparentReconversionCoverage">
                <span>Fonds moyen / rythme de sorties détaillée</span>
                <strong>${formatPilotageDays(coverage.apparent_reconversion_coverage_days)}</strong>
                <small>
                  soit
                  ${formatPilotageThirtyDayPeriods(coverage.apparent_reconversion_coverage_30_day_periods)}
                  de sorties moyennes
                </small>
              </article>
            </div>
          </article>
        </section>

        <details class="card pilotage-section-card pilotage-reconciliation-section pilotage-details-card">
          <summary class="pilotage-details-summary">
            <span class="pilotage-details-title">
              Diagnostic avancé : rapprochement stock numérique ↔ flux Cyclos
            </span>
            <span class="pilotage-details-cta">Afficher</span>
          </summary>

          <div class="pilotage-details-body">
            <div class="pilotage-section-heading pilotage-details-intro">
              <p>
                Cette lecture compare l’évolution du stock numérique observée dans Odoo
                au solde net des alimentations et sorties identifiées dans Cyclos.
              </p>
            </div>

            ${buildPilotageResidualCaution(data)}

            <div class="pilotage-metric-grid pilotage-reconciliation-grid">
              <article class="pilotage-metric-card" data-pilotage-help="numericStockVariation">
                <span>Variation du stock numérique</span>
                <strong>${formatPilotageSignedGonettes(reconciliation.numeric_stock_variation)}</strong>
                <small>Évolution du stock Odoo sur la période</small>
              </article>

              <article class="pilotage-metric-card" data-pilotage-help="netCyclosFlow">
                <span>Flux net Cyclos</span>
                <strong>${formatPilotageSignedGonettes(reconciliation.net_circuit_flow)}</strong>
                <small>Alimentations − sorties observées</small>
              </article>

              <article class="pilotage-metric-card" data-pilotage-help="stockFlowResidual">
                <span>Résiduel de rapprochement</span>
                <strong>${formatPilotageSignedGonettes(reconciliation.residual)}</strong>
                <small>Variation de stock − flux net Cyclos</small>
              </article>
            </div>
          </div>
        </details>
      </section>
  `;
}
