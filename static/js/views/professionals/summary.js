/*
 * MLCFlux
 * Vue : Professionnels & particuliers
 * Composant : Synthèse
 *
 * Extraction PROFESSIONALS-VIEWS001B.
 */

function renderProfessionalsSummaryTab(context = {}) {
  const {
    flowSummary,
    holdingsSummary,
    pilotageSummary,
  } = context;

  return `
<section
      class="professional-analysis-panel"
      data-professional-analysis-panel="summary"
    >
      ${renderProfessionalSummaryPanel(flowSummary, holdingsSummary, pilotageSummary)}
    </section>
  `;
}
