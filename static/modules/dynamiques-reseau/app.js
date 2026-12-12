"use strict";

/*
 * AUTO007 — Laboratoire des dynamiques de réseau
 * Interface autonome ; aucune donnée privée ni appel API.
 */

(() => {
  const buttons = document.querySelectorAll("[data-tab]");
  const names = ["hypotheses", "tests", "indicateurs", "activite", "methode"];

  function activate(name) {
    if (!names.includes(name)) return;

    buttons.forEach(button => {
      const active = button.dataset.tab === name;
      button.classList.toggle("active", active);
      button.setAttribute("aria-selected", String(active));
    });

    names.forEach(id => {
      const panel = document.getElementById("panel-" + id);
      if (panel) panel.hidden = id !== name;
    });
  }

  buttons.forEach(button => {
    button.addEventListener("click", () => {
      activate(button.dataset.tab);
    });
  });

  activate("hypotheses");
})();
