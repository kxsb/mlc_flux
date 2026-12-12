/*
 * MLCFlux
 * Vue : Pilotage monétaire
 * Composant : Circulation & rendement
 *
 * Extraction PILOTAGE-VIEWS001B.
 */

function renderPilotageCirculationTab(context) {
  const {
    circulation,
    retentionYield,
    internalReuseGlobal,
    internalReuseProfessionals,
    periodLm3,
    pilotagePartialMonthNote,
    pilotageReuseYearlyFootnote,
    pilotageLm3YearlyFootnote,
    data,
  } = context;

  return `
      <section class="pilotage-tab-panel hidden" data-pilotage-panel="circulation">
        <section class="pilotage-circulation-sequence pilotage-circulation-sequence-core">
          <section class="pilotage-charts-stack">
            <article class="card stats-chart-card stats-chart-card-full pilotage-chart-card pilotage-circulation-lead-chart">
              ${buildStatsChartHeader({
                chartKey: "pilotageRotation",
                title: "Rotation économique annualisée",
                description: "Ce graphe mesure mois par mois l’intensité de circulation de la Gonette numérique : volume d’activité économique rapporté à la masse numérique moyenne, puis annualisé.",
                supportsMetricToggle: false
              })}

              <div class="pilotage-chart-frame">
                <canvas id="pilotageRotationChart"></canvas>
              </div>
            </article>

            ${pilotagePartialMonthNote}
          </section>

          <section class="card pilotage-section-card pilotage-circulation-quality-card">
            <div class="pilotage-section-heading">
              <div class="stat-label">Circulation effective</div>
              <h3>Qualité de circulation</h3>
              <p>
                Ces indicateurs complètent la rotation monétaire par une lecture de la densité d’usage
                et du volume d’activité généré par rapport aux entrées ou aux sorties.
              </p>
            </div>

            <div class="pilotage-metric-grid pilotage-quality-grid">
              <article class="pilotage-metric-card" data-pilotage-help="transactionsPer1000G">
                <span>Transactions économiques pour 1 000 G</span>
                <strong>${formatPilotageTxPer1000G(circulation.transaction_intensity_per_1000_g)}</strong>
                <small>Nombre de paiements économiques rapporté à la masse numérique moyenne</small>
              </article>

              <article class="pilotage-metric-card" data-pilotage-help="economicActivityPerOutflow">
                <span>Activité générée pour 1 G sorti</span>
                <strong>${formatPilotageGonetteYield(retentionYield.economic_activity_per_outflow)}</strong>
                <small>Indicateur de rendement circulatoire avant sortie</small>
              </article>

              <article class="pilotage-metric-card" data-pilotage-help="economicActivityPerInflow">
                <span>Activité générée pour 1 G alimenté</span>
                <strong>${formatPilotageGonetteYield(retentionYield.economic_activity_per_inflow)}</strong>
                <small>Rapport entre activité économique et volume d’entrées</small>
              </article>
            </div>
          </section>
        </section>

        <section class="pilotage-circulation-sequence pilotage-circulation-sequence-reuse">
          <section class="card pilotage-section-card pilotage-reuse-overview-card">
            <div class="pilotage-section-heading">
              <div class="stat-label">Réemploi interne &amp; effet multiplicateur</div>
              <h3>Capacité moyenne de recirculation économique du réseau</h3>
              <p>
                Ces indicateurs mesurent la part des recettes économiques qui est redépensée
                dans le réseau, puis en déduisent un <strong>multiplicateur interne estimé</strong>.
                Ils éclairent la qualité d’ancrage économique de la circulation Gonette,
                au-delà du seul volume d’activité.
              </p>
            </div>

            <div class="pilotage-metric-grid pilotage-reuse-grid">
              <article class="pilotage-metric-card pilotage-reuse-highlight-card" data-pilotage-help="internalMultiplierGlobal">
                <span>Multiplicateur interne estimé</span>
                <strong>${formatPilotageMultiple(internalReuseGlobal.internal_multiplier_estimated)}</strong>
                <small>Réseau global · dérivé de la propension pondérée de réemploi</small>
              </article>

              <article class="pilotage-metric-card pilotage-reuse-highlight-card" data-pilotage-help="internalReusePropensityGlobal">
                <span>Propension pondérée de réemploi</span>
                <strong>${formatPilotagePercent(internalReuseGlobal.weighted_internal_reuse_propensity)}</strong>
                <small>
                  ${gonettes(internalReuseGlobal.reused_capped_volume || 0)}
                  réemployés sur
                  ${gonettes(internalReuseGlobal.received_volume || 0)}
                  reçus
                </small>
              </article>

              <article class="pilotage-metric-card pilotage-reuse-professional-card" data-pilotage-help="internalReusePropensityProfessionals">
                <span>Réemploi interne professionnel</span>
                <strong>${formatPilotagePercent(internalReuseProfessionals.weighted_internal_reuse_propensity)}</strong>
                <small>Part pondérée des recettes pros réémises dans l’activité économique</small>
              </article>

              <article class="pilotage-metric-card pilotage-reuse-professional-card" data-pilotage-help="internalMultiplierProfessionals">
                <span>Multiplicateur professionnel estimé</span>
                <strong>${formatPilotageMultiple(internalReuseProfessionals.internal_multiplier_estimated)}</strong>
                <small>Capacité de recirculation associée au réemploi des professionnels</small>
              </article>
            </div>
          </section>

          <section class="pilotage-charts-stack">
            <article class="card stats-chart-card stats-chart-card-full pilotage-chart-card pilotage-reuse-history-card">
              ${buildStatsChartHeader({
                chartKey: "pilotageInternalReuseHistory",
                title: "Réemploi interne & multiplicateur estimé — trajectoire annuelle",
                description: "Cette série suit la capacité de recirculation économique du réseau depuis 2019 : propension pondérée de réemploi et multiplicateur interne estimé, pour le réseau global et les professionnels.",
                supportsMetricToggle: false
              })}

              <div class="pilotage-chart-frame pilotage-chart-frame-reuse-history">
                <canvas id="pilotageInternalReuseHistoryChart"></canvas>
              </div>
            </article>

            ${pilotageReuseYearlyFootnote}
          </section>
        </section>

        <section class="pilotage-circulation-sequence pilotage-circulation-sequence-lm3">
          <section class="card pilotage-section-card pilotage-lm3-overview-card">
            <div class="pilotage-section-heading">
              <div class="stat-label">Injection monétaire &amp; effet LM3</div>
              <h3>Propagation des Gonettes nouvellement injectées</h3>
              <p>
                Le <strong>LM3 estimé</strong> mesure les recettes cumulées générées
                par les Gonettes converties puis dépensées, en suivant trois vagues
                successives de circulation. Il complète le multiplicateur interne :
                l’un décrit la recirculation moyenne du réseau, l’autre la propagation
                spécifique des injections.
              </p>
            </div>

            <aside class="pilotage-lm3-period-note">
              <strong>Période active.</strong>
              Les KPI LM3 ci-dessous sont recalculés sur la
              <strong>période de pilotage active</strong>.
              Sur une fenêtre courte ou partielle, ils décrivent la propagation
              observée dans la période sélectionnée ; le graphe annuel offre
              le repère historique complémentaire.
            </aside>

            <div class="pilotage-metric-grid pilotage-lm3-grid">
              <article class="pilotage-metric-card pilotage-lm3-highlight-card" data-pilotage-help="lm3Estimated">
                <span>LM3 estimé sur la période</span>
                <strong>${formatPilotageMultiple(periodLm3.lm3_estimated)}</strong>
                <small>Recettes cumulées après trois vagues d’échanges</small>
              </article>

              <article class="pilotage-metric-card pilotage-lm3-wave-card" data-pilotage-help="lm3Wave2">
                <span>Gain de vague 2</span>
                <strong>+${formatPilotageMultiple(periodLm3.wave_2)}</strong>
                <small>Réemploi des premiers receveurs de l’injection</small>
              </article>

              <article class="pilotage-metric-card pilotage-lm3-wave-card" data-pilotage-help="lm3Wave3">
                <span>Gain de vague 3</span>
                <strong>+${formatPilotageMultiple(periodLm3.wave_3)}</strong>
                <small>Propagation supplémentaire au troisième niveau</small>
              </article>

              <article class="pilotage-metric-card pilotage-lm3-depth-card" data-pilotage-help="lm3P3Actors">
                <span>Acteurs atteints au 3ᵉ niveau</span>
                <strong>${Number(periodLm3.p3_actor_count || 0).toLocaleString("fr-FR")}</strong>
                <small>P3 · profondeur de diffusion de l’injection</small>
              </article>
            </div>
          </section>

          <details class="card pilotage-section-card pilotage-lm3-chains-details" data-lm3-chains-details>
            <summary class="pilotage-details-summary">
              <span class="pilotage-details-title">
                Chaînes de circulation observées jusqu’au 3ᵉ niveau
              </span>
              <span class="pilotage-details-cta">Afficher</span>
            </summary>

            <div class="pilotage-details-body pilotage-lm3-chains-body">
              <div class="pilotage-section-heading pilotage-details-intro">
                <p>
                  Ce tableau agrège des triplets <strong>P1 → P2 → P3</strong>
                  réellement compatibles avec la période sélectionnée :
                  P1 a été alimenté, puis a payé P2, puis P2 a payé P3 plus tard.
                </p>
              </div>

              <div data-lm3-chains-body>
                <div class="pilotage-lm3-chains-placeholder">
                  Ouvre cette section pour charger les chaînes observées.
                </div>
              </div>
            </div>
          </details>

          <section class="pilotage-charts-stack">
            <article class="card stats-chart-card stats-chart-card-full pilotage-chart-card pilotage-lm3-history-card">
              ${buildStatsChartHeader({
                chartKey: "pilotageLm3History",
                title: "LM3 estimé — profondeur de propagation des alimentations",
                description: "Ce graphe décompose le LM3 annuel en trois composantes : dépense initiale, gain de vague 2 et gain de vague 3. Il montre comment les Gonettes nouvellement injectées se propagent dans le réseau.",
                supportsMetricToggle: false
              })}

              <div class="pilotage-chart-frame pilotage-chart-frame-lm3-history">
                <canvas id="pilotageLm3HistoryChart"></canvas>
              </div>
            </article>

            ${pilotageLm3YearlyFootnote}
          </section>


        </section>
      </section>
  `;
}
