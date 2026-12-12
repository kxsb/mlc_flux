/*
 * MLCFlux
 * Vue : Pilotage monétaire
 * Composant : Détention & ancrage
 *
 * Extraction PILOTAGE-VIEWS001B.
 */

function renderPilotageHoldingsTab(context) {
  const {
    reference,
    holdingsReference,
    holdingsClosing,
    holdingsReactivation,
    holdingsActive30Bucket,
    holdingsDormant31To90Bucket,
    holdingsDormant91To180Bucket,
    holdingsDormantGt180Bucket,
    holdingsDormantGt90Stock,
    holdingsDormantGt90Share,
    holdingsPartialMonthNote,
    holdingsPeriodNotice,
    data,
  } = context;

  return `
      <section class="pilotage-tab-panel hidden" data-pilotage-panel="holdings">
        <section class="card pilotage-section-card pilotage-holdings-overview-card">
          <div class="pilotage-section-heading">
            <div class="stat-label">Détention &amp; ancrage</div>
            <h3>Où la Gonette numérique stationne-t-elle — et reste-t-elle disponible pour circuler ?</h3>
            <p>
              Une Gonette dépensée ne disparaît pas : elle change de main.
              Cet onglet suit où elle stationne — chez les <strong>particuliers</strong>,
              les <strong>professionnels du réseau</strong> ou les <strong>comptes entreprise Gonette</strong> —
              puis mesure ce qui reste <strong>mobilisable</strong>, <strong>dormant</strong> ou <strong>réactivé</strong>.
            </p>
          </div>

          ${holdingsPeriodNotice}

          <aside class="pilotage-holdings-monetary-reference-pill">
            <span>Repère comptable</span>
            <strong>${gonettes(holdingsReference.average_numeric_mass || 0)}</strong>
            <small>
              Masse numérique moyenne Odoo · référence des parts affichées ici
            </small>
          </aside>

          <div class="pilotage-holdings-story-step pilotage-holdings-story-step-opening">
            <span>1</span>
            <div>
              <h3>Où stationne la Gonette numérique ?</h3>
              <p>
                Ces trois familles de comptes donnent la première lecture de la détention numérique sur la période.
              </p>
            </div>
          </div>

          <div class="pilotage-metric-grid pilotage-holdings-category-grid">
            <article class="pilotage-metric-card pilotage-holdings-highlight-card pilotage-holdings-category-card pilotage-holdings-category-users" data-pilotage-help="holdingsAverageUserStock">
              <span>Stock particulier moyen</span>
              <strong>${gonettes(holdingsReference.average_positive_user_stock || 0)}</strong>
              <small>
                ${formatPilotagePercent(holdingsReference.average_user_stock_share_of_numeric_mass)}
                de la masse numérique moyenne
              </small>
            </article>

            <article class="pilotage-metric-card pilotage-holdings-highlight-card pilotage-holdings-category-card pilotage-holdings-category-professionals" data-pilotage-help="holdingsAverageProfessionalNetworkStock">
              <span>Stock professionnels du réseau moyen</span>
              <strong>${gonettes(holdingsReference.average_positive_professional_network_stock || 0)}</strong>
              <small>
                ${formatPilotagePercent(holdingsReference.average_professional_network_stock_share_of_numeric_mass)}
                de la masse numérique moyenne · hors P0000 / P9999
              </small>
            </article>

            <article class="pilotage-metric-card pilotage-holdings-category-card" data-pilotage-help="holdingsAverageGonetteBusinessAccountsStock">
              <span>Stock comptes association / opérateurs</span>
              <strong>${
                Number(holdingsReference.operator_professional_refs_count || 0) > 0
                  ? gonettes(holdingsReference.average_positive_operator_professional_stock || 0)
                  : "—"
              }</strong>
              <small>
                ${
                  Number(holdingsReference.operator_professional_refs_count || 0) > 0
                    ? formatPilotagePercent(holdingsReference.average_operator_professional_stock_share_of_numeric_mass)
                    : "Non configuré pour cette instance"
                }
              </small>
            </article>

            <article class="pilotage-metric-card pilotage-holdings-category-card" data-pilotage-help="holdingsUnventilatedNumericMass">
              <span>Reste non ventilé / technique</span>
              <strong>${
                holdingsReference.average_unventilated_numeric_mass !== null
                && holdingsReference.average_unventilated_numeric_mass !== undefined
                  ? gonettes(holdingsReference.average_unventilated_numeric_mass)
                  : "—"
              }</strong>
              <small>
                ${
                  holdingsReference.average_unventilated_numeric_mass_share_of_numeric_mass !== null
                  && holdingsReference.average_unventilated_numeric_mass_share_of_numeric_mass !== undefined
                    ? formatPilotagePercent(holdingsReference.average_unventilated_numeric_mass_share_of_numeric_mass)
                    : "Écart non calculable"
                }
              </small>
            </article>

          </div>

          <div class="pilotage-holdings-ownership-context">
              <span>À la clôture</span>
              <strong>${formatPilotageInteger(holdingsClosing.users_positive || 0)} particuliers à solde positif</strong>
              <small>${gonettes(holdingsClosing.positive_user_stock || 0)} détenues</small>
            </div>

            </section>

                  <section class="pilotage-charts-stack">
            <div class="pilotage-holdings-story-step">
              <span>2</span>
              <div>
                <h3>Comment cette détention se répartit-elle et évolue-t-elle ?</h3>
                <p>
                  La composition situe les grandes parts de masse ; les stocks moyens montrent ensuite
                  les volumes réellement détenus et leur déplacement dans le temps.
                </p>
              </div>
            </div>

<article class="card stats-chart-card stats-chart-card-full pilotage-chart-card">
            ${buildStatsChartHeader({
              chartKey: "pilotageHoldingsMassComposition",
              title: "Composition de la masse numérique par catégorie de détenteurs",
              description: "Les barres empilées montrent la part moyenne de la masse numérique portée par les particuliers, les professionnels du réseau, les comptes entreprise Gonette et le reste non encore ventilé.",
              supportsMetricToggle: false
            })}

            <div class="pilotage-chart-frame pilotage-chart-frame-compact">
              <canvas id="pilotageHoldingsMassCompositionChart"></canvas>
            </div>
          </article>



          <article class="card stats-chart-card stats-chart-card-full pilotage-chart-card">
            ${buildStatsChartHeader({
              chartKey: "pilotageHoldingsStockShare",
              title: "Stocks numériques moyens par catégorie de détenteurs",
              description: "Ce graphe compare, mois par mois, le stock positif moyen détenu par les particuliers, celui des professionnels du réseau et celui des comptes entreprise Gonette.",
              supportsMetricToggle: false
            })}

            <div class="pilotage-chart-frame">
              <canvas id="pilotageHoldingsStockShareChart"></canvas>
            </div>
          </article>



            <div class="pilotage-holdings-story-step">
              <span>3</span>
              <div>
                <h3>Quelle part du stock particulier reste proche de l’activité ?</h3>
                <p>
                  Une monnaie détenue n’est pas nécessairement immobilisée. Cette lecture distingue
                  ce qui reste lié à une activité récente de ce qui s’éloigne progressivement de l’usage.
                </p>
              </div>
            </div>

<article class="card stats-chart-card stats-chart-card-full pilotage-chart-card">
            ${buildStatsChartHeader({
              chartKey: "pilotageHoldingsDormancy",
              title: "Masse particulière active / dormante",
              description: "Les barres empilées répartissent le stock positif particulier à la clôture de chaque mois selon la date de dernière activité du compte.",
              supportsMetricToggle: false
            })}

            <div class="pilotage-chart-frame">
              <canvas id="pilotageHoldingsDormancyChart"></canvas>
            </div>
          </article>

            <article class="card pilotage-section-card pilotage-holdings-dormancy-card">
            <div class="pilotage-section-heading">
              <h3>Masse active / dormante à la clôture</h3>
              <p>
                La dormance est mesurée par l’absence de toute transaction impliquant le compte particulier.
                Elle ne signifie pas automatiquement qu’un solde est « perdu », mais qu’il s’éloigne de l’activité récente.
              </p>
            </div>

            <div class="pilotage-metric-grid pilotage-holdings-dormancy-grid">
              <article class="pilotage-metric-card" data-pilotage-help="holdingsActive30Stock">
                <span>Actif ≤ 30 j</span>
                <strong>${gonettes(holdingsActive30Bucket.positive_user_stock || 0)}</strong>
                <small>
                  ${formatPilotageInteger(holdingsActive30Bucket.user_count || 0)} comptes ·
                  ${formatPilotagePercent(holdingsActive30Bucket.stock_share_of_positive_user_stock)}
                </small>
              </article>

              <article class="pilotage-metric-card" data-pilotage-help="holdingsDormant31To90Stock">
                <span>Dormant 31–90 j</span>
                <strong>${gonettes(holdingsDormant31To90Bucket.positive_user_stock || 0)}</strong>
                <small>
                  ${formatPilotageInteger(holdingsDormant31To90Bucket.user_count || 0)} comptes ·
                  ${formatPilotagePercent(holdingsDormant31To90Bucket.stock_share_of_positive_user_stock)}
                </small>
              </article>

              <article class="pilotage-metric-card" data-pilotage-help="holdingsDormantGt90Stock">
                <span>Dormant > 90 j</span>
                <strong>${gonettes(holdingsDormantGt90Stock || 0)}</strong>
                <small>
                  ${formatPilotageInteger(
                    Number(holdingsDormant91To180Bucket.user_count || 0) +
                    Number(holdingsDormantGt180Bucket.user_count || 0)
                  )} comptes ·
                  ${formatPilotagePercent(holdingsDormantGt90Share)}
                </small>
              </article>
            </div>
          </article>




            <div class="pilotage-holdings-story-step">
              <span>4</span>
              <div>
                <h3>Cette détention revient-elle vers l’économie locale ?</h3>
                <p>
                  La mobilisation rapporte les paiements U→P au stock particulier moyen :
                  elle relie la monnaie détenue à sa capacité à revenir vers les professionnels.
                </p>
              </div>
            </div>

<article class="card stats-chart-card stats-chart-card-full pilotage-chart-card">
            ${buildStatsChartHeader({
              chartKey: "pilotageHoldingsMobilization",
              title: "Intensité de mobilisation du stock particulier",
              description: "Chaque point indique le volume mensuel U→P observé pour 100 G de stock particulier moyen. L’unité est exprimée en G / 100 G détenues, pas en pourcentage.",
              supportsMetricToggle: false
            })}

            <div class="pilotage-chart-frame pilotage-chart-frame-compact">
              <canvas id="pilotageHoldingsMobilizationChart"></canvas>
            </div>
          </article>

            <article class="card pilotage-section-card pilotage-holdings-reactivation-card">
            <div class="pilotage-section-heading">
              <h3>Réactivation des stocks dormants</h3>
              <p>
                Un compte réactivé détenait un solde positif et était dormant depuis plus de 90 jours
                à l’ouverture de la période, puis a enregistré au moins une transaction.
              </p>
            </div>

            <div class="pilotage-metric-grid pilotage-holdings-reactivation-grid">
              <article class="pilotage-metric-card" data-pilotage-help="holdingsReactivatedUserCount">
                <span>Comptes réactivés</span>
                <strong>${formatPilotageInteger(holdingsReactivation.reactivated_user_count || 0)}</strong>
                <small>
                  ${formatPilotagePercent(holdingsReactivation.reactivated_user_share_of_dormant_gt_90_opening_users)}
                  des comptes dormants &gt; 90 j identifiés à l’ouverture
                </small>
              </article>

              <article class="pilotage-metric-card" data-pilotage-help="holdingsReactivatedOpeningStock">
                <span>Stock dormant porté par ces comptes</span>
                <strong>${gonettes(holdingsReactivation.reactivated_opening_stock || 0)}</strong>
                <small>
                  ${formatPilotagePercent(holdingsReactivation.reactivated_stock_share_of_dormant_gt_90_opening_stock)}
                  du stock dormant &gt; 90 j d’ouverture
                </small>
              </article>

              <article class="pilotage-metric-card" data-pilotage-help="holdingsReactivatedEconomicUpVolume">
                <span>Paiements U→P issus des comptes réactivés</span>
                <strong>${gonettes(holdingsReactivation.economic_up_volume_from_reactivated_users || 0)}</strong>
                <small>
                  ${formatPilotageInteger(holdingsReactivation.economic_up_transaction_count_from_reactivated_users || 0)}
                  transaction(s) économiques vers les pros
                </small>
              </article>
            </div>
          </article>




            ${holdingsPartialMonthNote}
          </section>      </section>
  `;
}
