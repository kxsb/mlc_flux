/*
 * MLCFlux
 * Vue : Professionnels & particuliers
 * Composant : Circulation & multiplicateur
 *
 * Extraction PROFESSIONALS-VIEWS001B.
 */

function renderProfessionalsCirculationTab(context = {}) {
  const {
    flowSummary,
    pilotageSummary,
    circulationTimeseries,
    reuseYearlySummary,
    chainFateSummary,
    consumptionMapSummary,
  } = context;

  return `
<section
      class="professional-analysis-panel hidden"
      data-professional-analysis-panel="circulation"
    >
      ${renderProfessionalCirculationPanel(
        flowSummary,
        pilotageSummary,
        circulationTimeseries,
        reuseYearlySummary,
        chainFateSummary,
        consumptionMapSummary
      )}
    </section>
  `;
}
