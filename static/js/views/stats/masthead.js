/*
 * MLCFlux
 * Vue : Statistiques globales
 * Composant transversal : bandeau d'introduction
 *
 * Extraction STATS-MASTHEAD001A.
 *
 * Ce composant est commun aux différents onglets de la vue
 * Statistiques globales.
 */

function renderStatsMasthead() {
  return `
<section class="card analysis-view-masthead stats-analysis-masthead">
      <div class="analysis-view-masthead-main">
        <h2>Synthèse des flux en MLC</h2>
        <p>
        Cette vue permets d'avoir une image globale des flux en monnaies locales.
        </p>
      </div>
    </section>
  `;
}
