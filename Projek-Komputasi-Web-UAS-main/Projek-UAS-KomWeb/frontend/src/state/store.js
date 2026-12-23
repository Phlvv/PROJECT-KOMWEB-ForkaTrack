// Penyimpanan state utama aplikasi & manajemen sesi di localStorage

export const state = {
  user: JSON.parse(localStorage.getItem("forkatrack_user") || "null"),
  view: "public",
  ringkasan: {
    total_proker_disetujui: 0,
    total_kegiatan_disetujui: 0,
    total_kegiatan_selesai: 0,
    total_rab_publik: 0,
    total_realisasi_publik: 0,
    total_selisih_publik: 0,
  },
  departemen: [],
  publicKegiatan: [],
  selectedDetail: null,
  internalProker: [],
  internalKegiatan: [],
  history: [],
  tab: "kegiatan",
  users: [],
  manage: null,
  editor: null,
  historyTitle: "",
  filters: { departemen: "", status: "", search: "" },
  notice: null,
};

export function saveSession(token, user) {
  localStorage.setItem("forkatrack_token", token);
  localStorage.setItem("forkatrack_user", JSON.stringify(user));
  state.user = user;
}

export function clearSession() {
  localStorage.removeItem("forkatrack_token");
  localStorage.removeItem("forkatrack_user");
  state.user = null;
  state.internalProker = [];
  state.internalKegiatan = [];
  state.history = [];
  state.historyTitle = "";
  state.users = [];
  state.manage = null;
  state.editor = null;
  state.tab = "kegiatan";
}

export function setNotice(type, text) {
  state.notice = { type, text };
}

export function clearNotice() {
  state.notice = null;
}

export function resetFilters() {
  state.filters = { departemen: "", status: "", search: "" };
}
