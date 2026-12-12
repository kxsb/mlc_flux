/*
 * MLCFlux — composant Sidebar
 *
 * Extraction SIDEBAR001A.
 *
 * Ce fichier contient uniquement la logique propre au volet latéral :
 * - repli / dépli ;
 * - rail compact ;
 * - icônes du rail ;
 * - synchronisation de la navigation.
 *
 * Le filtre global de période reste temporairement dans app.js.
 */

function initSidebarCollapse() {
  const collapseBtn = document.getElementById("sidebarCollapseBtn");
  const body = document.body;

  if (!collapseBtn || !body) {
    return;
  }

  const storageKey = "mlcflux_sidebar_collapsed";
  const stored = localStorage.getItem(storageKey);
  const isCollapsed = stored === "1";

  body.classList.toggle("sidebar-collapsed", isCollapsed);
  collapseBtn.setAttribute("aria-expanded", isCollapsed ? "false" : "true");
  collapseBtn.title = isCollapsed
    ? "Déplier le volet latéral"
    : "Replier le volet latéral";

  if (collapseBtn.dataset.bound === "true") {
    return;
  }

  collapseBtn.addEventListener("click", () => {
    const nextCollapsed = !body.classList.contains("sidebar-collapsed");

    body.classList.toggle("sidebar-collapsed", nextCollapsed);
    collapseBtn.setAttribute("aria-expanded", nextCollapsed ? "false" : "true");
    collapseBtn.title = nextCollapsed
      ? "Déplier le volet latéral"
      : "Replier le volet latéral";

    localStorage.setItem(storageKey, nextCollapsed ? "1" : "0");
  });

  collapseBtn.dataset.bound = "true";

  /*
   * SIDEBAR002A
   * Un clic sur une zone non interactive du volet latéral
   * replie / déplie la sidebar.
   */
  const sidebar = document.getElementById("sidebar");

  if (sidebar && sidebar.dataset.blankToggleBound !== "true") {
    sidebar.addEventListener("click", (event) => {
      const target = event.target;

      if (!(target instanceof Element)) {
        return;
      }

      /*
       * Ne jamais intercepter les vrais contrôles UI.
       */
      const interactive = target.closest(`
        button,
        a,
        input,
        select,
        textarea,
        label,
        summary,
        details,
        [role="button"],
        [role="tab"],
        [data-collapsed-view],
        #periodActiveSummary,
        #periodPreset,
        #periodStart,
        #periodEnd
      `);

      if (interactive) {
        return;
      }

      /*
       * Évite de replier la sidebar lorsqu'on termine
       * simplement une sélection de texte.
       */
      const selection = window.getSelection?.();

      if (selection && String(selection).trim()) {
        return;
      }

      collapseBtn.click();
    });

    sidebar.dataset.blankToggleBound = "true";
  }
}


/* SIDEBARCOLLAPSE001A/B — rail compact quand la sidebar est repliée */
const COLLAPSED_SIDEBAR_VIEW_META = {
  stats: {
    iconKey: "stats",
    label: "Statistiques globales",
  },
  "monetary-pilotage": {
    iconKey: "pilotage",
    label: "Pilotage monétaire",
  },
  pros: {
    iconKey: "users",
    label: "Professionnels & particuliers",
  },
  modules: {
    iconKey: "info",
    label: "Modules",
  },
  info: {
    iconKey: "info",
    label: "Info & méthodologie",
  },
  admin: {
    iconKey: "settings",
    label: "Administration & paramètres",
  },
};


/* SIDEBARCOLLAPSE001C — icônes SVG explicites pour le rail replié */
function getCollapsedSidebarPeriodIconSvg() {
  return `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect x="3.5" y="5" width="17" height="15.5" rx="3"></rect>
      <path d="M7 3.8v3.4M17 3.8v3.4M3.5 9.2h17"></path>
      <path d="M8 13h3M13 13h3M8 16.2h5"></path>
    </svg>
  `;
}

function getCollapsedSidebarIconSvg(iconKey) {
  const icons = {
    stats: `
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M4 19.5h16"></path>
        <path d="M7 16.5v-4.2"></path>
        <path d="M12 16.5V8.2"></path>
        <path d="M17 16.5v-6.7"></path>
      </svg>
    `,
    pilotage: `
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M5 14a7 7 0 1 1 14 0"></path>
        <path d="M12 14l4.3-4.3"></path>
        <circle cx="12" cy="14" r="1.1" fill="currentColor" stroke="none"></circle>
      </svg>
    `,
    users: `
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle cx="9" cy="9" r="2.6"></circle>
        <circle cx="16.5" cy="10.2" r="2.1"></circle>
        <path d="M4.8 18.2c.6-2.5 2.8-4 5.4-4s4.8 1.5 5.4 4"></path>
        <path d="M14.8 17.8c.4-1.8 1.8-3 3.7-3 1.1 0 2.1.4 2.8 1.1"></path>
      </svg>
    `,
    info: `
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="8.5"></circle>
        <path d="M12 10.5v5"></path>
        <circle cx="12" cy="7.6" r="0.9" fill="currentColor" stroke="none"></circle>
      </svg>
    `,
    settings: `
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="2.5"></circle>
        <path d="M12 4.5v2M12 17.5v2M4.5 12h2M17.5 12h2M6.7 6.7l1.4 1.4M15.9 15.9l1.4 1.4M17.3 6.7l-1.4 1.4M8.1 15.9l-1.4 1.4"></path>
      </svg>
    `,
  };

  return icons[iconKey] || icons.stats;
}


function getCollapsedSidebarPeriodLabel() {
  const start = appState.analysisPeriod?.start;
  const end = appState.analysisPeriod?.end;

  if (!start || !end) return "—";

  const startYear = start.slice(0, 4);
  const endYear = end.slice(0, 4);

  if (
    startYear === endYear
    && start.endsWith("-01-01")
    && end.endsWith("-12-31")
  ) {
    return startYear;
  }

  const compactStart = typeof formatIsoDateForSidebar === "function"
    ? formatIsoDateForSidebar(start).slice(0, 5)
    : start.slice(5);

  const compactEnd = typeof formatIsoDateForSidebar === "function"
    ? formatIsoDateForSidebar(end).slice(0, 5)
    : end.slice(5);

  return `${compactStart}→${compactEnd}`;
}

function getCollapsedSidebarFullPeriodLabel() {
  const start = appState.analysisPeriod?.start;
  const end = appState.analysisPeriod?.end;

  if (!start || !end) return "Période non définie";

  const formattedStart = typeof formatIsoDateForSidebar === "function"
    ? formatIsoDateForSidebar(start)
    : start;

  const formattedEnd = typeof formatIsoDateForSidebar === "function"
    ? formatIsoDateForSidebar(end)
    : end;

  return `${formattedStart} → ${formattedEnd}`;
}

function ensureCollapsedSidebarRail() {
  const sidebar = document.querySelector(".sidebar");
  if (!sidebar) return null;

  let rail = document.getElementById("collapsedSidebarRail");

  if (!rail) {
    rail = document.createElement("div");
    rail.id = "collapsedSidebarRail";
    rail.className = "sidebar-collapsed-rail";
    rail.innerHTML = `
      <button
        type="button"
        class="sidebar-collapsed-period"
        id="collapsedSidebarPeriod"
        title="Période active"
        aria-label="Période active"
      >
        <span class="sidebar-collapsed-icon-wrap sidebar-collapsed-period-icon" aria-hidden="true">
          ${getCollapsedSidebarPeriodIconSvg()}
        </span>
        <span class="sidebar-collapsed-period-label">Période</span>
        <strong data-collapsed-period-label>—</strong>
        <span class="sidebar-collapsed-period-mini">
          <span data-collapsed-period-fill></span>
        </span>
      </button>

      <nav class="sidebar-collapsed-nav" aria-label="Navigation compacte">
        ${Object.entries(COLLAPSED_SIDEBAR_VIEW_META).map(([view, meta]) => `
          <button
            type="button"
            class="sidebar-collapsed-nav-btn"
            data-collapsed-view="${view}"
            title="${escapeHtml(meta.label)}"
            aria-label="${escapeHtml(meta.label)}"
          >
            <span class="sidebar-collapsed-icon-wrap" aria-hidden="true">
              ${getCollapsedSidebarIconSvg(meta.iconKey)}
            </span>
          </button>
        `).join("")}
      </nav>
    `;

    const content = sidebar.querySelector(".sidebar-content");
    if (content) {
      content.insertAdjacentElement("afterend", rail);
    } else {
      sidebar.appendChild(rail);
    }
  }

  rail.querySelectorAll("[data-collapsed-view]").forEach((button) => {
    if (button.dataset.bound === "true") return;

    button.addEventListener("click", () => {
      const view = button.dataset.collapsedView;
      if (view) {
        void openViewProgressively(view);
      }
    });

    button.dataset.bound = "true";
  });

  const periodButton = rail.querySelector("#collapsedSidebarPeriod");
  if (periodButton && periodButton.dataset.bound !== "true") {
    periodButton.addEventListener("click", () => {
      document.body.classList.remove("sidebar-collapsed");

      const collapseBtn = document.getElementById("sidebarCollapseBtn");
      if (collapseBtn) {
        collapseBtn.setAttribute("aria-expanded", "true");
        collapseBtn.title = "Replier le panneau latéral";
      }

      localStorage.setItem("mlcflux_sidebar_collapsed", "0");

      window.requestAnimationFrame(() => {
        document.getElementById("periodActiveSummary")?.focus?.({ preventScroll: true });
      });
    });

    periodButton.dataset.bound = "true";
  }

  syncCollapsedSidebarState();
  return rail;
}

function syncCollapsedSidebarState(view = appState.currentView) {
  const rail = document.getElementById("collapsedSidebarRail");
  if (!rail) return;

  const mappedView = view === "network" || view === "pro-detail"
    ? "pros"
    : view;

  rail.querySelectorAll("[data-collapsed-view]").forEach((button) => {
    const isActive = button.dataset.collapsedView === mappedView;
    button.classList.toggle("sidebar-collapsed-nav-btn-active", isActive);
    button.setAttribute("aria-current", isActive ? "page" : "false");
  });

  const periodLabel = rail.querySelector("[data-collapsed-period-label]");
  const periodFill = rail.querySelector("[data-collapsed-period-fill]");
  const periodButton = rail.querySelector("#collapsedSidebarPeriod");

  if (periodLabel) {
    periodLabel.textContent = getCollapsedSidebarPeriodLabel();
  }

  if (periodButton) {
    periodButton.title = `Période active : ${getCollapsedSidebarFullPeriodLabel()}`;
    periodButton.setAttribute("aria-label", `Période active : ${getCollapsedSidebarFullPeriodLabel()}`);
  }

  if (periodFill) {
    const bounds = appState.periodBounds || {};
    const start = appState.analysisPeriod?.start;
    const end = appState.analysisPeriod?.end;
    const min = bounds.min || bounds.start;
    const max = bounds.max || bounds.end;

    const toTime = (value) => {
      const date = value ? new Date(`${value}T12:00:00`) : null;
      return date && !Number.isNaN(date.getTime()) ? date.getTime() : null;
    };

    const minTime = toTime(min);
    const maxTime = toTime(max);
    const startTime = toTime(start);
    const endTime = toTime(end);

    if (minTime && maxTime && startTime && endTime && maxTime > minTime) {
      const left = Math.max(0, Math.min(100, ((startTime - minTime) / (maxTime - minTime)) * 100));
      const right = Math.max(0, Math.min(100, ((endTime - minTime) / (maxTime - minTime)) * 100));
      periodFill.style.left = `${left}%`;
      periodFill.style.width = `${Math.max(4, right - left)}%`;
    } else {
      periodFill.style.left = "0";
      periodFill.style.width = "100%";
    }
  }
}


function syncSidebarView(view) {
  const map = {
    stats: "stats",
    "monetary-pilotage": "monetary-pilotage",
    pros: "pros",
    cartography: "cartography",
    territories: "territories",
    sectors: "sectors",
    network: "pros",
    modules: "modules",
    info: "info",
    admin: "admin",
    "pro-detail": "pros"
  };

  const targetValue = map[view] || "stats";

  document.querySelectorAll('input[name="dataView"]').forEach(radio => {
    radio.checked = radio.value === targetValue;
  });

  ensureCollapsedSidebarRail();
  syncCollapsedSidebarState(targetValue);
}

function refreshThemeSensitiveVisuals() {
  try {
    if (typeof refreshNetworkGraphTheme === "function") {
      refreshNetworkGraphTheme();
    }
  } catch (error) {
    console.warn(
      "Rafraîchissement du thème réseau impossible.",
      error
    );
  }

  const pilotagePayload =
    window.__pilotageTrajectoryRadarPayload;

  if (!pilotagePayload) {
    return;
  }

  window.requestAnimationFrame(() => {
    try {
      if (
        document.getElementById("pilotageTrajectoryRadarChart")
        && typeof renderPilotageTrajectoryRadarChart === "function"
      ) {
        renderPilotageTrajectoryRadarChart(
          pilotagePayload
        );
      }

      if (
        document.getElementById("pilotageTrajectoryRadarZoomChart")
        && typeof renderPilotageTrajectoryRadarZoomChart === "function"
      ) {
        renderPilotageTrajectoryRadarZoomChart(
          pilotagePayload
        );
      }
    } catch (error) {
      console.warn(
        "Rafraîchissement des graphiques sensibles au thème impossible.",
        error
      );
    }
  });
}
