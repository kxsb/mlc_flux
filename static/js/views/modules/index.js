/*
 * MLCFlux
 * Vue : Modules
 *
 * MODULES002B
 */

function renderModulesView() {
  appState.currentView = "modules";
  syncSidebarView("modules");
  setTitle("Modules");

  content.innerHTML = `
    <section class="modules-grid">

      <a
        class="module-card"
        href="/static/defis-pros-test.html"
        aria-label="Ouvrir le module Défis des pros — La Gonette"
      >
        <div class="module-card-topline">
          <span class="module-card-type">Module expérimental</span>
          <span class="module-card-arrow" aria-hidden="true">↗</span>
        </div>

        <div class="module-card-body">
          <h2>Défis des pros</h2>

          <p class="module-card-instance">
            La Gonette
          </p>

          <p class="module-card-description">
            Classements, défis et supports de valorisation
            des professionnels du réseau.
          </p>
        </div>

        <div class="module-card-footer">
          Ouvrir le module
        </div>
      </a>


      <a
        class="module-card"
        href="/static/modules/dynamiques-reseau/index.html"
        aria-label="Ouvrir le laboratoire des dynamiques de réseau"
      >
        <div class="module-card-topline">
          <span class="module-card-type">Module expérimental</span>
          <span class="module-card-arrow" aria-hidden="true">↗</span>
        </div>

        <div class="module-card-body">
          <h2>Dynamiques de réseau</h2>
          <p class="module-card-instance">
            Laboratoire de recherche
          </p>
          <p class="module-card-description">
            Masse critique, circulation et hypothèses
            d'auto-entraînement des monnaies locales.
          </p>
        </div>

        <div class="module-card-footer">
          Ouvrir le laboratoire
        </div>
      </a>

    </section>
  `;
}

window.renderModulesView = renderModulesView;
