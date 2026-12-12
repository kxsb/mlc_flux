/*
 * MLCFlux
 * Vue : Professionnels & particuliers
 * Composant : Analyse sectorielle
 *
 * Extraction PROFESSIONALS-VIEWS001B.
 */

function renderProfessionalsSectorsTab(context = {}) {
  return `
<section
      class="professional-analysis-panel hidden"
      data-professional-analysis-panel="structures"
    >
      <section class="card professional-analysis-roadmap-card">
        <div class="professional-analysis-section-heading">
          <div class="stat-label">Onglet 5 · Analyse sectorielle</div>
          <h3>Comprendre comment les secteurs structurent l’activité en Gonette</h3>
          <p>
            Cet onglet reprend désormais l’analyse sectorielle auparavant isolée
            dans le menu principal : poids des grandes familles d’activité,
            volumes reçus et réémis, origine des recettes, réutilisation
            et profils sectoriels du réseau.
          </p>
        </div>
      </section>

      <section
        id="professionalSectorAnalysisPanel"
        class="professional-sector-analysis-panel"
        data-professional-sector-analysis-hydrated="false"
      >
        <section class="card professional-analysis-roadmap-card">
          <div class="professional-analysis-section-heading">
            <div class="stat-label">Chargement à l’ouverture</div>
            <h3>L’analyse sectorielle apparaîtra ici</h3>
            <p>
              Les données sectorielles sont chargées uniquement lorsque cet onglet est ouvert,
              afin de ne pas alourdir l’arrivée dans la vue générale.
            </p>
          </div>
        </section>
      </section>
    </section>
  `;
}
