// Tab dashboard, daftar proker, modal kelola kegiatan/edit, dan tabel akun pengurus
import { formatRp, escapeHtml, formatDate } from "../utils/format.js";
import { BACKEND_ORIGIN } from "../api/client.js";

const e = escapeHtml;
const STATUS_PELAKSANAAN = ["direncanakan", "berjalan", "selesai", "ditunda"];

export function renderTabs(state, canManage, canReview) {
  const tabs = [["kegiatan", "Kegiatan & Persetujuan"]];
  if (canManage) tabs.push(["input", "Input Data"]);
  if (canReview) tabs.push(["akun", "Akun Pengurus"]);
  return `
    <div class="tab-bar" role="tablist">
      ${tabs
        .map(([id, label]) => `<button type="button" role="tab" class="tab-btn ${state.tab === id ? "is-active" : ""}" data-tab="${id}">${label}</button>`)
        .join("")}
    </div>`;
}

export function renderProkerList(state) {
  return `
    <section class="card">
      <div class="card-header">
        <div><h2 class="card-title">Daftar Program Kerja</h2>
        <p class="card-subtitle">Ubah atau hapus program kerja. Program yang masih punya kegiatan tidak dapat dihapus.</p></div>
        <span class="count-chip">${state.internalProker.length} Proker</span>
      </div>
      <div class="table-wrap"><table>
        <thead><tr><th>Program Kerja</th><th>Departemen</th><th>Periode</th><th class="text-right">Aksi</th></tr></thead>
        <tbody>${
          state.internalProker.length === 0
            ? `<tr><td colspan="4" class="empty-cell">Belum ada program kerja.</td></tr>`
            : state.internalProker
                .map(
                  (p) => `<tr>
              <td><div class="cell-title">${e(p.nama_proker)}</div><div class="cell-sub">${e(p.tujuan)}</div></td>
              <td><span class="dept-pill">${e(p.kode_departemen)}</span></td>
              <td>${e(p.periode_tahun)}</td>
              <td class="text-right"><div class="action-group action-end">
                <button class="btn btn-soft btn-sm btn-edit-proker" data-id="${e(p.id)}" type="button">Edit</button>
                <button class="btn btn-soft-danger btn-sm btn-del-proker" data-id="${e(p.id)}" type="button">Hapus</button>
              </div></td></tr>`,
                )
                .join("")
        }</tbody></table></div>
    </section>`;
}

export function renderUsersTab(state, registerFormHtml) {
  const roleLabel = (r) => r.replace(/_/g, " ");
  return `
    ${registerFormHtml}
    <section class="card">
      <div class="card-header"><div><h2 class="card-title">Daftar Akun Pengurus</h2>
        <p class="card-subtitle">Akun nonaktif tidak dapat login. Tidak ada pendaftaran mandiri.</p></div>
        <span class="count-chip">${state.users.length} Akun</span></div>
      <div class="table-wrap"><table>
        <thead><tr><th>Nama</th><th>Email / NIM</th><th>Peran</th><th>Status</th><th class="text-right">Aksi</th></tr></thead>
        <tbody>${state.users
          .map(
            (u) => `<tr>
          <td><div class="cell-title">${e(u.nama_lengkap)}</div><div class="cell-sub">${e(u.nama_departemen || "-")}</div></td>
          <td>${e(u.email)}<div class="cell-sub">${e(u.nim)}</div></td>
          <td>${e(roleLabel(u.role))}</td>
          <td><span class="badge ${u.is_active ? "badge-disetujui" : "badge-draft"}">${u.is_active ? "aktif" : "nonaktif"}</span></td>
          <td class="text-right">${
            u.id === state.user.id
              ? `<span class="muted">Akun Anda</span>`
              : `<button class="btn btn-soft btn-sm btn-toggle-user" data-id="${e(u.id)}" data-active="${u.is_active}" type="button">${u.is_active ? "Nonaktifkan" : "Aktifkan"}</button>`
          }</td></tr>`,
          )
          .join("")}</tbody></table></div>
    </section>`;
}

function fileLink(url, label) {
  const href = /^https?:/.test(url) ? url : `${BACKEND_ORIGIN}${url}`;
  return `<a href="${e(href)}" target="_blank" rel="noopener">${e(label)}</a>`;
}

export function renderManageModal(state) {
  const m = state.manage;
  if (!m) return "";
  const k = m.kegiatan;
  const canManage = ["kepala_departemen", "bph"].includes(state.user.role);
  const locked = ["menunggu_persetujuan", "disetujui"].includes(k.status_publikasi);
  const r = m.ringkasan_anggaran || {};
  return `
  <div class="modal-backdrop" data-close="manage">
    <div class="modal-box" role="dialog" aria-modal="true">
      <div class="modal-head"><div><h3>${e(k.nama_kegiatan)}</h3>
        <small class="muted">${e(k.nama_departemen)} · ${e(formatDate(k.tanggal_mulai))} s/d ${e(formatDate(k.tanggal_selesai))} · ${e(k.lokasi)}</small></div>
        <button class="btn btn-soft btn-sm btn-close-modal" type="button">Tutup</button></div>
      ${locked ? `<div class="alert alert-info static-alert">Kegiatan ${e(k.status_publikasi.replace(/_/g, " "))}: data anggaran dan dokumen tidak dapat dihapus.</div>` : ""}
      <p class="muted">Total RAB <strong>${formatRp(r.total_rab || 0)}</strong> · Realisasi <strong>${formatRp(r.total_realisasi || 0)}</strong> · Selisih <strong>${formatRp(r.total_selisih || 0)}</strong></p>
      <h4>Rincian RAB & Realisasi</h4>
      <div class="table-wrap"><table>
        <thead><tr><th>Item</th><th class="text-right">RAB</th><th class="text-right">Realisasi</th><th>Bukti</th><th class="text-right">Aksi</th></tr></thead>
        <tbody>${
          m.rincian_anggaran.length === 0
            ? `<tr><td colspan="5" class="empty-cell">Belum ada item anggaran.</td></tr>`
            : m.rincian_anggaran
                .map(
                  (a) => `<tr>
          <td><div class="cell-title">${e(a.nama_item)}</div><div class="cell-sub">${e(a.kategori_anggaran)}</div></td>
          <td class="text-right mono">${formatRp(a.jumlah_rab)}</td><td class="text-right mono">${formatRp(a.jumlah_realisasi)}</td>
          <td>${a.dokumen_pendukung_url ? fileLink(a.dokumen_pendukung_url, "Lihat") : "-"}</td>
          <td class="text-right">${locked || !canManage ? "" : `<button class="btn btn-soft-danger btn-sm btn-del-anggaran" data-id="${e(a.id)}" type="button">Hapus</button>`}</td></tr>`,
                )
                .join("")
        }</tbody></table></div>
      <h4>Dokumentasi & Laporan</h4>
      <div class="table-wrap"><table>
        <thead><tr><th>Judul</th><th>Jenis</th><th>Berkas</th><th class="text-right">Aksi</th></tr></thead>
        <tbody>${
          m.dokumentasi.length === 0
            ? `<tr><td colspan="4" class="empty-cell">Belum ada dokumen.</td></tr>`
            : m.dokumentasi
                .map(
                  (d) => `<tr><td>${e(d.judul_dokumen)}</td><td>${e(d.jenis_dokumen.replace(/_/g, " "))}</td>
          <td>${fileLink(d.file_url, "Buka")}</td>
          <td class="text-right">${locked || !canManage ? "" : `<button class="btn btn-soft-danger btn-sm btn-del-dok" data-id="${e(d.id)}" type="button">Hapus</button>`}</td></tr>`,
                )
                .join("")
        }</tbody></table></div>
    </div>
  </div>`;
}

export function renderEditorModal(state) {
  const ed = state.editor;
  if (!ed) return "";
  if (ed.type === "proker") {
    const p = state.internalProker.find((x) => x.id === ed.id);
    if (!p) return "";
    return `
    <div class="modal-backdrop" data-close="editor"><div class="modal-box modal-sm">
      <form id="form-edit-proker" class="form-stack">
        <div class="modal-head"><h3>Edit Program Kerja</h3></div>
        <div class="field-group"><label>Nama Program Kerja</label><input id="ed-nama" value="${e(p.nama_proker)}" required /></div>
        <div class="field-group"><label>Deskripsi</label><input id="ed-desc" value="${e(p.deskripsi)}" required /></div>
        <div class="field-group"><label>Tujuan</label><input id="ed-tujuan" value="${e(p.tujuan)}" required /></div>
        <div class="action-group"><button class="btn btn-primary" type="submit">Simpan</button>
        <button class="btn btn-soft btn-close-modal" type="button">Batal</button></div>
      </form></div></div>`;
  }
  const k = state.internalKegiatan.find((x) => x.id === ed.id);
  if (!k) return "";
  return `
    <div class="modal-backdrop" data-close="editor"><div class="modal-box modal-sm">
      <form id="form-edit-kegiatan" class="form-stack">
        <div class="modal-head"><h3>Edit Kegiatan</h3></div>
        <div class="field-group"><label>Nama Kegiatan</label><input id="ed-nama" value="${e(k.nama_kegiatan)}" required /></div>
        <div class="field-group"><label>Deskripsi</label><input id="ed-desc" value="${e(k.deskripsi)}" required /></div>
        <div class="field-group"><label>Tujuan</label><input id="ed-tujuan" value="${e(k.tujuan)}" required /></div>
        <div class="form-row">
          <div class="field-group"><label>Tanggal Mulai</label><input type="date" id="ed-mulai" value="${e(formatDate(k.tanggal_mulai))}" required /></div>
          <div class="field-group"><label>Tanggal Selesai</label><input type="date" id="ed-selesai" value="${e(formatDate(k.tanggal_selesai))}" required /></div>
        </div>
        <div class="form-row">
          <div class="field-group"><label>Lokasi</label><input id="ed-lokasi" value="${e(k.lokasi)}" required /></div>
          <div class="field-group"><label>Status Pelaksanaan</label><select id="ed-status">${STATUS_PELAKSANAAN.map((s) => `<option value="${s}" ${s === k.status_pelaksanaan ? "selected" : ""}>${s}</option>`).join("")}</select></div>
        </div>
        <div class="action-group"><button class="btn btn-primary" type="submit">Simpan</button>
        <button class="btn btn-soft btn-close-modal" type="button">Batal</button></div>
      </form></div></div>`;
}
