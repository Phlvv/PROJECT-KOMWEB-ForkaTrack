// Handler: tab, modal kelola, edit/hapus proker & kegiatan, hapus anggaran/dokumen, aktif/nonaktif akun
import {
  fetchKegiatanInternalDetail, updateProker, deleteProker, updateKegiatan, deleteKegiatan,
  deleteAnggaran, deleteDokumen, setUserActive,
} from "../api/endpoints.js";
import { state, setNotice, clearNotice } from "../state/store.js";

export function bindManageEvents(actions) {
  const run = async (fn, okMsg, after) => {
    try {
      await fn();
      if (okMsg) setNotice("info", okMsg);
      await (after ? after() : actions.loadInternalData());
    } catch (err) {
      if (actions.handleAuthError(err)) return;
      setNotice("error", err.message);
      actions.render();
    }
  };
  const openManage = (id) =>
    fetchKegiatanInternalDetail(id).then((r) => { state.manage = r.data; });
  const close = () => { state.manage = null; state.editor = null; actions.render(); };

  document.querySelectorAll(".tab-btn").forEach((b) =>
    b.addEventListener("click", () => { state.tab = b.dataset.tab; clearNotice(); actions.render(); window.scrollTo({ top: 0 }); }));

  document.querySelectorAll(".btn-manage").forEach((b) =>
    b.addEventListener("click", () => run(() => openManage(b.dataset.id), null, () => actions.render())));

  document.querySelectorAll(".btn-close-modal").forEach((b) => b.addEventListener("click", close));
  document.querySelectorAll(".modal-backdrop").forEach((bd) =>
    bd.addEventListener("click", (ev) => { if (ev.target === bd) close(); }));

  document.querySelectorAll(".btn-edit-proker").forEach((b) =>
    b.addEventListener("click", () => { state.editor = { type: "proker", id: Number(b.dataset.id) }; actions.render(); }));
  document.querySelectorAll(".btn-edit-kegiatan").forEach((b) =>
    b.addEventListener("click", () => { state.editor = { type: "kegiatan", id: Number(b.dataset.id) }; actions.render(); }));

  document.getElementById("form-edit-proker")?.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const id = state.editor.id;
    state.editor = null;
    run(() => updateProker(id, {
      nama_proker: document.getElementById("ed-nama").value,
      deskripsi: document.getElementById("ed-desc").value,
      tujuan: document.getElementById("ed-tujuan").value,
    }), "Program kerja berhasil diperbarui.");
  });

  document.getElementById("form-edit-kegiatan")?.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const id = state.editor.id;
    state.editor = null;
    run(() => updateKegiatan(id, {
      nama_kegiatan: document.getElementById("ed-nama").value,
      deskripsi: document.getElementById("ed-desc").value,
      tujuan: document.getElementById("ed-tujuan").value,
      tanggal_mulai: document.getElementById("ed-mulai").value,
      tanggal_selesai: document.getElementById("ed-selesai").value,
      lokasi: document.getElementById("ed-lokasi").value,
      status_pelaksanaan: document.getElementById("ed-status").value,
    }), "Kegiatan berhasil diperbarui.");
  });

  document.querySelectorAll(".btn-del-proker").forEach((b) =>
    b.addEventListener("click", () => {
      if (confirm("Hapus program kerja ini?")) run(() => deleteProker(b.dataset.id), "Program kerja dihapus.");
    }));
  document.querySelectorAll(".btn-del-kegiatan").forEach((b) =>
    b.addEventListener("click", () => {
      const pub = b.dataset.status === "disetujui" ? "Kegiatan ini SUDAH DIPUBLIKASIKAN dan akan hilang dari portal publik. " : "";
      if (confirm(pub + "Hapus kegiatan ini beserta anggaran dan dokumennya?")) run(() => deleteKegiatan(b.dataset.id), "Kegiatan dihapus.");
    }));

  const refreshManage = () => { const id = state.manage.kegiatan.id; return openManage(id).then(() => actions.loadInternalData()); };
  document.querySelectorAll(".btn-del-anggaran").forEach((b) =>
    b.addEventListener("click", () => {
      if (confirm("Hapus item anggaran ini?")) run(() => deleteAnggaran(b.dataset.id), "Item anggaran dihapus.", refreshManage);
    }));
  document.querySelectorAll(".btn-del-dok").forEach((b) =>
    b.addEventListener("click", () => {
      if (confirm("Hapus dokumen ini?")) run(() => deleteDokumen(b.dataset.id), "Dokumen dihapus.", refreshManage);
    }));

  document.querySelectorAll(".btn-toggle-user").forEach((b) =>
    b.addEventListener("click", () =>
      run(() => setUserActive(b.dataset.id, b.dataset.active !== "true"), "Status akun diperbarui.")));
}
