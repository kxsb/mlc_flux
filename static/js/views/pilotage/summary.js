/*
 * MLCFlux
 * Vue : Pilotage monétaire
 * Composant : Synthèse
 *
 * Extraction PILOTAGE-VIEWS001B.
 */

function renderPilotageSummaryTab(context) {
  const {
    previousSummary,
    flow,
    reference,
    previousData,
    pilotageSeriesForCharts,
    circulation,
    retentionYield,
    coverage,
    data,
  } = context;

  return `
      <section class="pilotage-tab-panel" data-pilotage-panel="summary">
        <section class="pilotage-primary-kpi-grid pilotage-instrument-grid">
          ${buildPilotageInstrumentCard({
            helpKey: "annualizedRotation",
            label: "Rotation économique annualisée",
            valueHtml: formatPilotageMultiple(circulation.annualized_economic_activity_intensity_indicative) + " <span>/ an</span>",
            deltaHtml: buildPilotageDeltaLine({
              currentValue: circulation.annualized_economic_activity_intensity_indicative,
              previousValue: getPilotageNestedValue(previousData, "pilotage_metrics.circulation.annualized_economic_activity_intensity_indicative"),
              mode: "absolute",
              unit: "×",
              digits: 2
            }),
            subtext: formatPilotageMultiple(circulation.economic_activity_intensity)
              + " sur la période · activité économique / masse numérique moyenne",
            badgeLabel: "Repère : période affichée",
            badgeTone: "history",
            badgeTooltip: getPilotageReferenceTypeTooltip(data.benchmarks || {}, "displayed_period"),
            gaugeHtml: buildPilotageGaugeFromSeries({
              items: pilotageSeriesForCharts,
              key: "annualized_economic_activity_intensity_indicative",
              currentValue: circulation.annualized_economic_activity_intensity_indicative,
              formatter: formatPilotageMultiple
            }),
            sparklineHtml: buildPilotageSparkline({
              items: pilotageSeriesForCharts,
              key: "annualized_economic_activity_intensity_indicative",
              label: "Tendance mensuelle de la rotation économique annualisée"
            }),
            insightHtml: "Lecture relative : intensité située par rapport aux mois disponibles."
          })}

          ${buildPilotageInstrumentCard({
            helpKey: "netInflowRetention",
            label: "Entrées conservées après sorties des alimentations",
            valueHtml: formatPilotagePercent(retentionYield.net_inflow_retention_rate),
            deltaHtml: buildPilotageDeltaLine({
              currentValue: retentionYield.net_inflow_retention_rate,
              previousValue: getPilotageNestedValue(previousData, "pilotage_metrics.retention_and_yield.net_inflow_retention_rate"),
              mode: "points",
              digits: 1
            }),
            subtext: "Part nette des Gonettes alimentées qui restent dans le circuit sur la période",
            badgeLabel: "Repère : enquête nationale",
            badgeTone: "national",
            badgeTooltip: getPilotageReferenceTypeTooltip(data.benchmarks || {}, "national_survey"),
            gaugeHtml: buildPilotageLinearGauge({
              value: retentionYield.net_inflow_retention_rate,
              min: -0.25,
              max: 0.5,
              marker: 0.132,
              scaleStart: "-25 %",
              scaleEnd: "+50 %",
              markerLabel: "Repère national 2022 indicatif : 13,2 % de rétention apparente"
            }),
            sparklineHtml: buildPilotageSparkline({
              items: pilotageSeriesForCharts,
              key: "net_inflow_retention_rate",
              label: "Tendance mensuelle de la rétention nette"
            }),
            insightHtml: "Repère indicatif : les définitions et périodes doivent rester comparables."
          })}

          ${buildPilotageInstrumentCard({
            helpKey: "economicActivityPerOutflow",
            label: "Activité générée pour 1 G sorti",
            valueHtml: formatPilotageGonetteYield(retentionYield.economic_activity_per_outflow),
            deltaHtml: buildPilotageDeltaLine({
              currentValue: retentionYield.economic_activity_per_outflow,
              previousValue: getPilotageNestedValue(previousData, "pilotage_metrics.retention_and_yield.economic_activity_per_outflow"),
              mode: "yield",
              unit: "G/G",
              digits: 2
            }),
            subtext: "Volume d’activité économique rapporté aux reconversions / sorties",
            badgeLabel: "Repère : proxy interne",
            badgeTone: "proxy",
            badgeTooltip: getPilotageReferenceTypeTooltip(data.benchmarks || {}, "internal_proxy"),
            gaugeHtml: buildPilotageGaugeFromSeries({
              items: pilotageSeriesForCharts,
              key: "economic_activity_per_outflow",
              currentValue: retentionYield.economic_activity_per_outflow,
              formatter: formatPilotageGonetteYield
            }),
            sparklineHtml: buildPilotageSparkline({
              items: pilotageSeriesForCharts,
              key: "economic_activity_per_outflow",
              label: "Tendance mensuelle de l’activité générée avant sortie"
            }),
            insightHtml: "Proxy de rendement avant sortie, distinct d’un LM3 strict."
          })}

          ${buildPilotageInstrumentCard({
            helpKey: "apparentReconversionCoverage",
            label: "Fonds moyen / rythme de sorties des reconversions",
            valueHtml: formatPilotageThirtyDayPeriods(coverage.apparent_reconversion_coverage_30_day_periods),
            deltaHtml: buildPilotageDeltaLine({
              currentValue: coverage.apparent_reconversion_coverage_30_day_periods,
              previousValue: getPilotageNestedValue(previousData, "pilotage_metrics.reconversion_coverage_proxy.apparent_reconversion_coverage_30_day_periods"),
              mode: "months",
              digits: 1
            }),
            subtext: formatPilotageDays(coverage.apparent_reconversion_coverage_days)
              + " au rythme moyen des sorties observées",
            badgeLabel: "Repère : prudence interne",
            badgeTone: "internal",
            badgeTooltip: getPilotageReferenceTypeTooltip(data.benchmarks || {}, "internal_caution"),
            gaugeHtml: buildPilotageGaugeFromSeries({
              items: pilotageSeriesForCharts,
              key: "apparent_reconversion_coverage_30_day_periods",
              currentValue: coverage.apparent_reconversion_coverage_30_day_periods,
              formatter: formatPilotageThirtyDayPeriods
            }),
            sparklineHtml: buildPilotageSparkline({
              items: pilotageSeriesForCharts,
              key: "apparent_reconversion_coverage_30_day_periods",
              label: "Tendance mensuelle de la couverture apparente"
            }),
            insightHtml: "Robustesse apparente : repère de pilotage, pas ratio bancaire."
          })}
        </section>

        ${buildPilotageReferenceLegend(data.benchmarks || {})}

        ${buildPilotageTrajectoryDigest(data, previousData, previousSummary?.period)}

        ${buildPilotageSummaryReading({
          flow,
          reference,
          retentionYield,
          coverage
        })}

        ${buildPilotageFlowBalanceCard(flow)}

        <section class="card pilotage-context-card pilotage-reference-visual-card">
          <div class="pilotage-section-heading">
            <h3>Grandeurs de référence de la période</h3>
            <p>
              Les valeurs brutes sont regroupées par fonction : circulation, flux d’entrée/sortie, garantie.
            </p>
          </div>

          <div class="pilotage-reference-visual-grid">
            ${buildPilotageReferenceVisualItem({
              helpKey: "economicActivityVolume",
              group: "Circulation",
              label: "Activité économique",
              valueHtml: gonettes(flow.economic_activity_volume || 0),
              subtext: `${(flow.economic_activity_transaction_count || 0).toLocaleString("fr-FR")} transactions économiques`,
              barValue: flow.economic_activity_volume || 0,
              barMax: Math.max(
                Number(flow.economic_activity_volume || 0),
                Number(reference.average_numeric_mass || 0),
                1
              ),
              barTone: "activity",
              barLabel: `${formatPilotageMultiple(getPilotageSafeRatio(flow.economic_activity_volume, reference.average_numeric_mass))} la masse moyenne`
            })}

            ${buildPilotageReferenceVisualItem({
              helpKey: "averageNumericMass",
              group: "Socle monétaire",
              label: "Masse numérique moyenne",
              valueHtml: gonettes(reference.average_numeric_mass || 0),
              subtext: `${(reference.day_count || 0).toLocaleString("fr-FR")} jours couverts`,
              barValue: reference.average_numeric_mass || 0,
              barMax: Math.max(
                Number(flow.economic_activity_volume || 0),
                Number(reference.average_numeric_mass || 0),
                1
              ),
              barTone: "stock",
              barLabel: "stock moyen disponible"
            })}

            ${buildPilotageReferenceVisualItem({
              helpKey: "inflowVolume",
              group: "Flux",
              label: "Alimentations",
              valueHtml: gonettes(flow.inflow_volume || 0),
              subtext: `${(flow.inflow_transaction_count || 0).toLocaleString("fr-FR")} opérations`,
              barValue: flow.inflow_volume || 0,
              barMax: Math.max(
                Number(flow.inflow_volume || 0),
                Number(flow.outflow_volume || 0),
                1
              ),
              barTone: "inflow",
              barLabel: "base entrante"
            })}

            ${buildPilotageReferenceVisualItem({
              helpKey: "outflowVolume",
              group: "Flux",
              label: "Sorties",
              valueHtml: gonettes(flow.outflow_volume || 0),
              subtext: `${(flow.outflow_transaction_count || 0).toLocaleString("fr-FR")} opérations`,
              barValue: flow.outflow_volume || 0,
              barMax: Math.max(
                Number(flow.inflow_volume || 0),
                Number(flow.outflow_volume || 0),
                1
              ),
              barTone: "outflow",
              barLabel: `${formatPilotagePercent(getPilotageSafeRatio(flow.outflow_volume, flow.inflow_volume))} des alimentations`
            })}

            ${buildPilotageReferenceVisualItem({
              helpKey: "netFlowPressure",
              group: "Flux",
              label: "Solde net",
              valueHtml: formatPilotageSignedGonettes(flow.net_circuit_flow || 0),
              subtext: "alimentations − sorties",
              barValue: Math.abs(Number(flow.net_circuit_flow || 0)),
              barMax: Math.max(
                Math.abs(Number(flow.net_circuit_flow || 0)),
                Number(flow.inflow_volume || 0),
                1
              ),
              barTone: Number(flow.net_circuit_flow || 0) >= 0 ? "net-positive" : "net-negative",
              barLabel: `${formatPilotagePercent(getPilotageSafeRatio(Math.abs(Number(flow.net_circuit_flow || 0)), flow.inflow_volume))} des alimentations`,
              emphasis: true
            })}

            ${buildPilotageReferenceVisualItem({
              helpKey: "averageNumericGuaranteeFund",
              group: "Garantie",
              label: "Fonds de garantie numérique moyen",
              valueHtml: accountingEuros(reference.average_numeric_guarantee_fund || 0),
              subtext: "moyenne quotidienne",
              barValue: reference.average_numeric_guarantee_fund || 0,
              barMax: Math.max(
                Number(reference.average_numeric_guarantee_fund || 0),
                Number(reference.average_numeric_mass || 0),
                1
              ),
              barTone: "guarantee",
              barLabel: `${formatPilotagePercent(getPilotageSafeRatio(reference.average_numeric_guarantee_fund, reference.average_numeric_mass))} de la masse moyenne`
            })}
          </div>
        </section>

        <aside class="pilotage-method-note">
          <strong>Point méthodologique.</strong>
          Ces KPI croisent les <strong>stocks quotidiens Odoo</strong>
          et les <strong>flux numériques Cyclos</strong> sur une même période effective.
          Les analyses de détention, de concentration et de masse active / dormante
          viendront enrichir cette lecture.
        </aside>
      </section>
  `;
}
