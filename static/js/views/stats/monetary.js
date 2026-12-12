/*
 * MLCFlux
 * Vue : Statistiques globales
 * Onglet : Masse monétaire & garanties
 *
 * Extraction STATS-TABS002A.
 *
 * Ce fichier porte actuellement le panneau et son point de montage.
 * Le renderer asynchrone renderMonetaryIndicatorsTab() sera isolé
 * dans une étape dédiée.
 */

function renderStatsMonetaryTab() {
  return `
    <section class="stats-tab-panel hidden" data-stats-panel="monetary">
      <div id="monetaryIndicatorsTab">
        <div class="card">
          Chargement des indicateurs de masse monétaire et de garanties...
        </div>
      </div>
    </section>
  `;
}
