/*
 * MLCFlux
 * Vue : Pilotage monétaire
 * Composant : Bandeau transversal
 *
 * Extraction PILOTAGE-VIEWS001B.
 */

function renderPilotageMasthead(context) {
  const {
    circulation,
    pilotagePeriodNotice,
  } = context;

  return `
      <section class="card pilotage-overview-card analysis-view-masthead pilotage-analysis-masthead">
        <div class="analysis-view-masthead-main pilotage-overview-header pilotage-overview-header-refined">
          <div class="stat-label">Analyse croisée Odoo × Cyclos</div>
          <h2>La Gonette numérique circule. Mais que raconte vraiment son mouvement&nbsp;?</h2>
          <p>
            Cette lecture croise les <strong>flux Cyclos</strong> et les <strong>stocks comptables Odoo</strong>
            pour distinguer ce qui <strong>entre</strong>, ce qui <strong>circule</strong>,
            ce qui <strong>s’ancre</strong> et ce qui reste <strong>à remobiliser</strong>.
          </p>
        </div>

        <aside class="analysis-view-masthead-aside">
          <div class="analysis-view-masthead-kpi">
            <strong>Stocks × flux</strong>
            <span>Une lecture croisée entre circulation numérique et repères comptables.</span>
          </div>

          <div class="analysis-view-masthead-note">
            La synthèse pose les ratios clés. Les onglets suivants approfondissent la circulation,
            les garanties et la détention.
          </div>
        </aside>

        <div class="analysis-view-masthead-period">
          ${pilotagePeriodNotice}
        </div>
      </section>
  `;
}
