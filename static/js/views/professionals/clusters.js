/*
 * MLCFlux
 * Vue : Professionnels & particuliers
 * Composant : Cartographie des clusters
 *
 * Extraction PROFESSIONALS-VIEWS001B.
 */

function renderProfessionalsClustersTab(context = {}) {
  return `
<section
      class="professional-analysis-panel hidden"
      data-professional-analysis-panel="clusters"
    >
      <section class="card professional-analysis-roadmap-card">
        <div class="professional-analysis-section-heading">
          <div class="stat-label">Onglet 4 · Cartographie des clusters</div>
          <h3>Relier les pôles d’activité et les territoires d’usage</h3>
          <p>
            Cet onglet devient l’espace cartographique de la vue
            <strong>Professionnels &amp; particuliers</strong>. Il réunit la cartographie
            des professionnels et l’analyse territoriale par code postal, afin de faire
            apparaître les pôles d’activité, les bassins d’usage et les structures spatiales
            de circulation de la Gonette.
          </p>
        </div>
      </section>

      <section
        id="professionalClustersPanel"
        class="professional-clusters-panel"
        data-professional-clusters-hydrated="false"
      >
        <section class="card professional-analysis-roadmap-card">
          <div class="professional-analysis-section-heading">
            <div class="stat-label">Chargement à l’ouverture</div>
            <h3>Les cartes et analyses territoriales apparaîtront ici</h3>
            <p>
              Les données cartographiques et territoriales sont chargées uniquement
              lorsque cet onglet est ouvert, afin de préserver le temps d’entrée
              dans la vue générale.
            </p>
          </div>
        </section>
      </section>
    </section>
  `;
}
