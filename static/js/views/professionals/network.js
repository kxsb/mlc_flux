/*
 * MLCFlux
 * Vue : Professionnels & particuliers
 * Composant : Réseau interprofessionnel
 *
 * Extraction PROFESSIONALS-VIEWS001B.
 */

function renderProfessionalsNetworkTab(context = {}) {
  return `
<section
      class="professional-analysis-panel hidden"
      data-professional-analysis-panel="network"
    >
      <section class="card professional-analysis-roadmap-card">
        <div class="professional-analysis-section-heading">
          <div class="stat-label">Onglet 3 · Constellations interpro</div>
          <h3>Explorer la structure relationnelle des échanges P→P</h3>
          <p>
            Cet onglet cartographie les relations monétaires entre professionnels :
            liens dirigés, volumes cumulés, profils de réception et de réémission,
            voisinages actifs et acteurs structurants du réseau.
          </p>
        </div>
      </section>

      <section
        id="professionalNetworkPanel"
        class="professional-network-panel"
        data-professional-network-hydrated="false"
      >
        <section class="card professional-analysis-roadmap-card">
          <div class="professional-analysis-section-heading">
            <div class="stat-label">Chargement à l’ouverture</div>
            <h3>L’atlas relationnel apparaîtra ici</h3>
            <p>
              Les données réseau sont chargées uniquement lorsque cet onglet est ouvert,
              afin de préserver le temps d’entrée dans la vue générale.
            </p>
          </div>
        </section>
      </section>
    </section>
  `;
}
