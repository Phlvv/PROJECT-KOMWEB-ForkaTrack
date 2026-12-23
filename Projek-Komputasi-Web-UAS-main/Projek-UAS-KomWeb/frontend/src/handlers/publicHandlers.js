// Event listener untuk navigasi navbar, filter Portal Publik, modal detail RAB, & logout

import {
  state,
  clearSession,
  clearNotice,
  resetFilters,
} from "../state/store.js";

export function bindPublicEvents(actions) {
  document.getElementById("nav-public")?.addEventListener("click", () => {
    state.view = "public";
    clearNotice();
    actions.loadPublicData();
  });

  document.getElementById("nav-login")?.addEventListener("click", () => {
    state.view = "login";
    clearNotice();
    actions.render();
  });

  document.getElementById("nav-dashboard")?.addEventListener("click", () => {
    state.view = "dashboard";
    clearNotice();
    actions.loadInternalData();
  });

  document.getElementById("btn-logout")?.addEventListener("click", () => {
    clearSession();
    state.selectedDetail = null;
    clearNotice();
    state.view = "public";
    actions.loadPublicData();
  });

  const applyFilter = () => {
    state.filters.departemen = document.getElementById("filter-dept").value;
    state.filters.status = document.getElementById("filter-status").value;
    state.filters.search = document.getElementById("filter-search").value;
    actions.loadPublicData();
  };

  document
    .getElementById("btn-apply-filter")
    ?.addEventListener("click", applyFilter);
  document.getElementById("filter-search")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") applyFilter();
  });
  document.getElementById("btn-reset-filter")?.addEventListener("click", () => {
    resetFilters();
    actions.loadPublicData();
  });

  document.querySelectorAll(".btn-detail").forEach((btn) => {
    btn.addEventListener("click", () =>
      actions.openDetailModal(btn.dataset.id),
    );
  });

  document.getElementById("btn-close-detail")?.addEventListener("click", () => {
    state.selectedDetail = null;
    actions.render();
  });
}
