/*
 * MLCFlux
 * Vue : Statistiques globales
 * Onglet : Opérations associatives / techniques
 *
 * Extraction STATS-TABS002A.
 */

function renderStatsOperationsTab(stats) {
  const integerFr = (value) => Number(value || 0).toLocaleString("fr-FR", {
    maximumFractionDigits: 0
  });

  const operationsOperatorProfiles = stats.operations_operator_profiles || {};
  const operationsOperatorProfileDefinitions = [
    {
      key: "P0000_involved",
      code: "P0000",
      title: "Compte opérateur historique",
      description: "Opérations impliquant le compte P0000."
    },
    {
      key: "P9999_involved",
      code: "P9999",
      title: "Compte de collecte mensualisée",
      description: "Opérations impliquant le compte P9999."
    },
    {
      key: "P0000_P9999_bridge",
      code: "P0000 ↔ P9999",
      title: "Flux entre comptes opérateurs",
      description: "Opérations reliant directement P0000 et P9999."
    }
  ];

  const operationsOperatorProfilesHtml = operationsOperatorProfileDefinitions.map((definition) => {
    const profile = operationsOperatorProfiles[definition.key] || {};
    return `
      <article class="activity-flow-card">
        <div class="activity-flow-heading">
          <span class="activity-flow-code">${definition.code}</span>
          <h4>${definition.title}</h4>
        </div>
        <p class="activity-flow-description">${definition.description}</p>
        <div class="activity-flow-metrics">
          <div class="activity-flow-metric">
            <span class="activity-flow-metric-label">Opérations</span>
            <strong>${integerFr(profile.nb_transactions || 0)}</strong>
          </div>
          <div class="activity-flow-metric">
            <span class="activity-flow-metric-label">Volume</span>
            <strong>${euro(profile.volume_total || 0)}</strong>
          </div>
          <div class="activity-flow-metric">
            <span class="activity-flow-metric-label">Montant moyen</span>
            <strong>${euro(profile.montant_moyen || 0)}</strong>
          </div>
        </div>
      </article>
    `;
  }).join("");

  return `
    <section class="stats-tab-panel hidden" data-stats-panel="operations">
      <div class="grid operations-kpi-grid">
        <div class="card stat-card-static">
          ${statLabelWithHelp(
            "Opérations associatives / techniques",
            "Nombre de mouvements classés hors activité économique centrale : gestion, correction, comptes opérateurs ou cas techniques."
          )}
          <div class="stat-value">${integerFr(stats.nb_operations_assoc_tech || 0)}</div>
          <div class="stat-subtext">Tous les mouvements hors activité économique centrale</div>
        </div>

        <div class="card stat-card-static">
          ${statLabelWithHelp(
            "Volume associé",
            "Montant total des opérations associatives ou techniques observées sur la période."
          )}
          <div class="stat-value">${euro(stats.volume_operations_assoc_tech || 0)}</div>
          <div class="stat-subtext">${euro(stats.montant_moyen_operations_assoc_tech || 0)} par opération en moyenne</div>
        </div>

        <div class="card stat-card-static">
          ${statLabelWithHelp(
            "Comptes opérateurs",
            "Mouvements impliquant les comptes P0000 ou P9999, suivis séparément du réseau professionnel marchand."
          )}
          <div class="stat-value">${integerFr(stats.nb_operations_operator_accounts || 0)}</div>
          <div class="stat-subtext">${euro(stats.volume_operations_operator_accounts || 0)} de mouvements impliquant P0000 / P9999</div>
        </div>

        <div class="card stat-card-static">
          ${statLabelWithHelp(
            "Particuliers → comptes techniques",
            "Nombre de flux depuis des comptes particuliers vers des comptes techniques, lus à part de l’activité économique."
          )}
          <div class="stat-value">${integerFr(stats.nb_operations_user_to_technical_accounts || 0)}</div>
          <div class="stat-subtext">${euro(stats.volume_operations_user_to_technical_accounts || 0)} sur la période</div>
        </div>

        <div class="card stat-card-static">
          ${statLabelWithHelp(
            "Montant moyen U→compte technique",
            "Volume des flux particuliers vers comptes techniques divisé par leur nombre d’opérations."
          )}
          <div class="stat-value">${euro(stats.montant_moyen_user_to_technical_accounts || 0)}</div>
          <div class="stat-subtext">Bloc structurel à lire comme opérations de gestion / correction</div>
        </div>
      </div>

      <section class="card activity-flow-overview">
        <div class="activity-flow-overview-header">
          <h3>Comptes opérateurs P0000 et P9999</h3>
          <p>
            Ces comptes concentrent les flux associatifs ou techniques exclus de l’activité économique centrale.
            Ils sont présentés séparément car leur rôle et leur structure de transactions diffèrent nettement.
          </p>
        </div>
        <div class="activity-flow-grid">
          ${operationsOperatorProfilesHtml}
        </div>
      </section>

      <section class="card activity-flow-overview operations-technical-flow-overview">
        <div class="activity-flow-overview-header">
          <h3>Flux particuliers vers comptes techniques</h3>
          <p>
            Cette famille regroupe structurellement les flux <strong>U→T</strong>.
            L’audit des libellés montre qu’il s’agit très majoritairement d’annulations,
            avoirs, clôtures ou corrections, mais la classification affichée ici ne dépend pas des libellés libres.
          </p>
        </div>

        <div class="activity-flow-grid operations-technical-flow-grid">
          <article class="activity-flow-card">
            <div class="activity-flow-heading">
              <span class="activity-flow-code">U→T</span>
              <h4>Particuliers vers compte technique</h4>
            </div>
            <p class="activity-flow-description">
              Mouvements sortant d’un compte particulier vers l’acteur technique.
              Ce bloc doit être lu à part de l’activité économique.
            </p>
            <div class="activity-flow-metrics">
              <div class="activity-flow-metric">
                <span class="activity-flow-metric-label">Opérations</span>
                <strong>${integerFr(stats.nb_operations_user_to_technical_accounts || 0)}</strong>
              </div>
              <div class="activity-flow-metric">
                <span class="activity-flow-metric-label">Volume</span>
                <strong>${euro(stats.volume_operations_user_to_technical_accounts || 0)}</strong>
              </div>
              <div class="activity-flow-metric">
                <span class="activity-flow-metric-label">Montant moyen</span>
                <strong>${euro(stats.montant_moyen_user_to_technical_accounts || 0)}</strong>
              </div>
            </div>
          </article>
        </div>
      </section>

      <div id="operationsStatsCharts"></div>
    </section>
  `;
}
