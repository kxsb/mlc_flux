/*
 * MLCFlux
 * Vue : Statistiques globales
 * Onglet : Alimentation / sorties
 *
 * Extraction STATS-TABS002A.
 */

function renderStatsCircuitTab(stats) {
  const integerFr = (value) => Number(value || 0).toLocaleString("fr-FR", {
    maximumFractionDigits: 0
  });

  const circuitInflowDestinations = stats.circuit_inflow_destinations || {};
  const circuitInflowDefinitions = [
    {
      key: "T→U",
      title: "Vers les particuliers",
      description: "Alimentations numériques adressées à des comptes particuliers."
    },
    {
      key: "T→P",
      title: "Vers les professionnels",
      description: "Alimentations numériques adressées à des comptes professionnels."
    },
    {
      key: "T→T",
      title: "Résiduel technique",
      description: "Cas très marginaux d’alimentation technique interne."
    }
  ];

  const circuitInflowDestinationsHtml = circuitInflowDefinitions.map((definition) => {
    const flow = circuitInflowDestinations[definition.key] || {};
    return `
      <article class="activity-flow-card">
        <div class="activity-flow-heading">
          <span class="activity-flow-code">${definition.key}</span>
          <h4>${definition.title}</h4>
        </div>
        <p class="activity-flow-description">${definition.description}</p>
        <div class="activity-flow-metrics">
          <div class="activity-flow-metric">
            <span class="activity-flow-metric-label">Opérations</span>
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
    <section class="stats-tab-panel hidden" data-stats-panel="circuit">
      <div class="grid circuit-kpi-grid">
        <div class="card stat-card-static">
          ${statLabelWithHelp(
            "Opérations d’alimentation",
            "Nombre d’opérations qui ajoutent des Gonettes numériques au circuit sur la période."
          )}
          <div class="stat-value">${integerFr(stats.nb_alimentations_circuit || 0)}</div>
          <div class="stat-subtext">${euro(stats.montant_moyen_alimentation || 0)} par opération en moyenne</div>
        </div>

        <div class="card stat-card-static">
          ${statLabelWithHelp(
            "Volume alimenté",
            "Montant total de Gonettes numériques entrées dans le circuit pendant la période."
          )}
          <div class="stat-value">${euro(stats.volume_alimente_circuit || 0)}</div>
          <div class="stat-subtext">Entrées de Gonettes numériques sur la période</div>
        </div>

        <div class="card stat-card-static">
          ${statLabelWithHelp(
            "Opérations de sortie",
            "Nombre d’opérations qui retirent des Gonettes numériques du circuit, notamment les reconversions."
          )}
          <div class="stat-value">${integerFr(stats.nb_sorties_circuit || 0)}</div>
          <div class="stat-subtext">${euro(stats.montant_moyen_sortie || 0)} par opération en moyenne</div>
        </div>

        <div class="card stat-card-static">
          ${statLabelWithHelp(
            "Volume sorti",
            "Montant total de Gonettes numériques sorties du circuit pendant la période."
          )}
          <div class="stat-value">${euro(stats.volume_sorti_circuit || 0)}</div>
          <div class="stat-subtext">Reconversions / sorties professionnelles</div>
        </div>

        <div class="card stat-card-static">
          ${statLabelWithHelp(
            "Écart net entrées – sorties",
            "Différence entre le volume alimenté et le volume sorti sur la période ; il s’agit d’un flux net, pas d’un stock."
          )}
          <div class="stat-value">${euro(stats.ecart_net_circuit || 0)}</div>
          <div class="stat-subtext">Indicateur de flux sur la période, pas un stock de monnaie</div>
        </div>
      </div>

      <section class="card activity-flow-overview">
        <div class="activity-flow-overview-header">
          <h3>Destinataires des alimentations</h3>
          <p>
            Répartition structurelle des entrées de Gonettes numériques :
            vers les particuliers, vers les professionnels, et résidu technique marginal.
          </p>
        </div>
        <div class="activity-flow-grid">
          ${circuitInflowDestinationsHtml}
        </div>
      </section>

      <div id="circuitStatsCharts"></div>
    </section>
  `;
}
