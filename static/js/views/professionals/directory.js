/*
 * MLCFlux
 * Vue : Professionnels & particuliers
 * Composant : Liste & fiches
 *
 * Extraction PROFESSIONALS-VIEWS001B.
 */

function renderProfessionalsDirectoryTab(context = {}) {
  return `
<section
      class="professional-analysis-panel hidden"
      data-professional-analysis-panel="directory"
    >
      <section class="card professional-analysis-directory-intro">
        <div class="professional-analysis-section-heading">
          <div class="stat-label">Onglet 6 · Liste &amp; fiches individuelles</div>
          <h3>Explorer les professionnels acteur par acteur</h3>
          <p>
            Le classement existant est conservé ici. Il servira de base à la future
            exploration enrichie : soldes, trajectoires, profils de réemploi,
            contexte sectoriel et territorial, puis enrichissements publics lorsque
            nous ouvrirons ce chantier.
          </p>
        </div>
      </section>

      <section id="professionalsDirectoryPanel"></section>
    </section>
  `;
}
