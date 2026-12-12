/*
 * MLCFlux
 * Vue : Professionnels & particuliers
 * Composant : Bandeau transversal
 *
 * Extraction PROFESSIONALS-VIEWS001B.
 */

function renderProfessionalsMasthead(context = {}) {
  const {
    activeProfessionals,
    professionalAnalysisHeroCopy,
  } = context;

  return `
<section class="card professional-analysis-hero analysis-view-masthead professional-analysis-masthead">
      <div class="professional-analysis-hero-main analysis-view-masthead-main">
        <div class="stat-label" data-professional-analysis-hero-eyebrow>${professionalAnalysisHeroCopy.eyebrow}</div>
        <h2 data-professional-analysis-hero-title>${professionalAnalysisHeroCopy.title}</h2>
        <p data-professional-analysis-hero-body>${professionalAnalysisHeroCopy.body}</p>
      </div>

      <div class="professional-analysis-hero-aside analysis-view-masthead-aside">
        <div class="professional-analysis-hero-kpi analysis-view-masthead-kpi">
          <strong>${Number(activeProfessionals || 0).toLocaleString("fr-FR")}</strong>
          <span>professionnel(s) visibles dans le classement de la période</span>
        </div>
        <div class="professional-analysis-hero-note analysis-view-masthead-note" data-professional-analysis-hero-note>
          ${professionalAnalysisHeroCopy.note}
        </div>
      </div>
    </section>
  `;
}
