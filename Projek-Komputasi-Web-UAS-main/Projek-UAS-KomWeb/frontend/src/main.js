// Entry point aplikasi ForkaTrack: penghubung state, API, views, dan event handlers

import "./style.css";
import "./mobile.css";
import "./manage.css";
import {
  fetchPublicDashboard,
  fetchPublicKegiatan,
  fetchKegiatanDetail,
  fetchInternalProker,
  fetchInternalKegiatan,
  fetchUsers,
} from "./api/endpoints.js";
import { state, clearSession, setNotice } from "./state/store.js";
import { renderNavbar, renderNotice } from "./components/navbar.js";
import { renderPublicView } from "./views/publicView.js";
import { renderLoginView } from "./views/loginView.js";
import { renderDashboardView } from "./views/dashboardView.js";
import { bindPublicEvents } from "./handlers/publicHandlers.js";
import { bindAuthEvents } from "./handlers/authHandlers.js";
import { bindDashboardEvents } from "./handlers/dashboardHandlers.js";
import { bindManageEvents } from "./handlers/manageHandlers.js";

const app = document.querySelector("#app");

function handleAuthError(err) {
  if (String(err?.message || "").includes("401")) {
    clearSession();
    state.view = "login";
    setNotice(
      "error",
      "Sesi login sudah berakhir atau tidak valid. Silakan login kembali.",
    );
    render();
    return true;
  }
  return false;
}

async function loadPublicData() {
  try {
    const [dashRes, kegRes] = await Promise.all([
      fetchPublicDashboard(),
      fetchPublicKegiatan(state.filters),
    ]);
    state.ringkasan = dashRes.data?.ringkasan || state.ringkasan;
    state.departemen = dashRes.data?.departemen || [];
    state.publicKegiatan = kegRes.data || [];
  } catch (err) {
    console.warn("Backend belum aktif:", err.message);
  }
  render();
}

async function loadInternalData() {
  if (!state.user) return;
  try {
    const [prokRes, kegRes, dashRes] = await Promise.all([
      fetchInternalProker(),
      fetchInternalKegiatan(),
      fetchPublicDashboard(),
    ]);
    state.internalProker = prokRes.data || [];
    state.internalKegiatan = kegRes.data || [];
    state.departemen = dashRes.data?.departemen || state.departemen;
    if (["bph", "koordinator_mahasiswa"].includes(state.user.role)) {
      const usersRes = await fetchUsers();
      state.users = usersRes.data || [];
    }
  } catch (err) {
    if (handleAuthError(err)) return;
    setNotice("error", `Gagal memuat data internal: ${err.message}`);
  }
  render();
}

async function openDetailModal(kegiatanId) {
  try {
    const res = await fetchKegiatanDetail(kegiatanId);
    state.selectedDetail = res.data;
    render();
  } catch (err) {
    setNotice("error", err.message);
    render();
  }
}

const actions = {
  render,
  loadPublicData,
  loadInternalData,
  openDetailModal,
  handleAuthError,
};

function render() {
  app.innerHTML = `
    ${renderNavbar(state)}
    <main class="container">
      ${renderNotice(state.notice)}
      ${state.view === "public" ? renderPublicView(state) : ""}
      ${state.view === "login" ? renderLoginView() : ""}
      ${state.view === "dashboard" && state.user ? renderDashboardView(state) : ""}
    </main>
  `;

  document.querySelectorAll(".table-wrap table").forEach((t) => {
    const heads = [...t.querySelectorAll("thead th")].map((th) => th.textContent.trim());
    t.querySelectorAll("tbody tr").forEach((tr) =>
      [...tr.children].forEach((td, i) => (td.dataset.label = heads[i] || "")),
    );
  });

  bindPublicEvents(actions);
  bindAuthEvents(actions);
  bindDashboardEvents(actions);
  bindManageEvents(actions);

  if (state.notice) {
    clearTimeout(window.__noticeTimer);
    window.__noticeTimer = setTimeout(() => {
      state.notice = null;
      document.querySelector(".alert")?.remove();
    }, 5000);
  }
}

loadPublicData();
