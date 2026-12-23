// Tampilan Dashboard Internal modern: summary strip, form step bernomor dengan label jelas, tabel workflow, timeline audit, & tambah akun

import { formatRp, escapeHtml, formatDateTime } from "../utils/format.js";
import { renderTabs, renderProkerList, renderUsersTab, renderManageModal, renderEditorModal } from "./manageView.js";

function getDeptBadgeClass(kode) {
  const k = String(kode || "").toUpperCase();
  if (["BPH", "VENTURA", "PSDM", "KOMINFO", "DEPRESI"].includes(k)) {
    return `dept-pill dept-${k.toLowerCase()}`;
  }
  return "dept-pill";
}

export function renderDashboardView(state) {
  const canManage = ["kepala_departemen", "bph"].includes(state.user.role);
  const canReview = ["bph", "koordinator_mahasiswa"].includes(state.user.role);

  const countTotal = state.internalKegiatan.length;
  const countPending = state.internalKegiatan.filter(
    (k) => k.status_publikasi === "menunggu_persetujuan",
  ).length;
  const countApproved = state.internalKegiatan.filter(
    (k) => k.status_publikasi === "disetujui",
  ).length;
  const countRevision = state.internalKegiatan.filter(
    (k) => k.status_publikasi === "revisi" || k.status_publikasi === "draft",
  ).length;

  return `
    <section class="dash-header">
      <div>
        <div class="hero-eyebrow dash-eyebrow">
          ${escapeHtml(state.user.role.replace(/_/g, " "))}${state.user.kode_departemen ? ` · ${escapeHtml(state.user.kode_departemen)}` : ""}
        </div>
        <h1 class="dash-title">Halo, ${escapeHtml(state.user.nama_lengkap)}</h1>
        <p class="card-subtitle">Panel manajemen internal program kerja, anggaran kegiatan, dan verifikasi publikasi.</p>
      </div>
      <div class="dash-mini-stats">
        <div class="mini-stat">
          <span class="mono">${state.internalProker.length}</span>
          <small>Proker</small>
        </div>
        <div class="mini-stat">
          <span class="mono">${countTotal}</span>
          <small>Kegiatan</small>
        </div>
        <div class="mini-stat stat-amber">
          <span class="mono">${countPending}</span>
          <small>Menunggu</small>
        </div>
        <div class="mini-stat stat-emerald">
          <span class="mono">${countApproved}</span>
          <small>Disetujui</small>
        </div>
        <div class="mini-stat stat-slate">
          <span class="mono">${countRevision}</span>
          <small>Draft/Revisi</small>
        </div>
      </div>
    </section>

    ${renderTabs(state, canManage, canReview)}

    ${state.tab === "input" && canManage ? renderManagementForms(state) + renderProkerList(state) : ""}
    ${state.tab === "akun" && canReview ? renderUsersTab(state, renderRegisterUserForm(state.departemen)) : ""}
    ${
      state.tab === "kegiatan" || !["input", "akun"].includes(state.tab)
        ? `
    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Daftar Kegiatan & Alur Persetujuan</h2>
          <p class="card-subtitle">Pantau status publikasi setiap kegiatan, ajukan verifikasi, atau buka riwayat audit trail.</p>
        </div>
        <span class="count-chip">${countTotal} Kegiatan</span>
      </div>
      ${renderKegiatanTable(state, canManage, canReview)}
      ${renderHistoryBox(state)}
    </section>
`
        : ""
    }
    ${renderManageModal(state)}
    ${renderEditorModal(state)}
  `;
}

function renderManagementForms(state) {
  const isBph = state.user.role === "bph";

  return `
    <div class="grid-2 form-grid">
      <form id="form-proker" class="card form-card form-stack">
        <div class="form-card-head">
          <span class="step-badge">01</span>
          <div>
            <h3>Tambah Program Kerja</h3>
            <small class="muted">Kode fitur F-03</small>
          </div>
        </div>
        ${
          isBph
            ? `
          <div class="field-group">
            <label for="proker-dept">Departemen</label>
            <select id="proker-dept">
              <option value="">Default (${escapeHtml(state.user.kode_departemen || "BPH")})</option>
              ${state.departemen
                .map(
                  (d) =>
                    `<option value="${escapeHtml(d.id)}">${escapeHtml(d.nama_departemen)} (${escapeHtml(d.kode_departemen)})</option>`,
                )
                .join("")}
            </select>
          </div>
        `
            : ""
        }
        <div class="field-group">
          <label for="proker-nama">Nama Program Kerja</label>
          <input type="text" id="proker-nama" placeholder="Mis. Forkavibe Batch 2" required />
        </div>
        <div class="field-group">
          <label for="proker-desc">Deskripsi</label>
          <input type="text" id="proker-desc" placeholder="Ringkasan pelaksanaan program kerja" required />
        </div>
        <div class="field-group">
          <label for="proker-tujuan">Tujuan</label>
          <input type="text" id="proker-tujuan" placeholder="Target hasil yang ingin dicapai" required />
        </div>
        <button class="btn btn-primary btn-block" type="submit">Simpan Program Kerja</button>
      </form>

      <form id="form-kegiatan" class="card form-card form-stack">
        <div class="form-card-head">
          <span class="step-badge">02</span>
          <div>
            <h3>Tambah Kegiatan Pelaksanaan</h3>
            <small class="muted">Kode fitur F-01 · status awal DRAFT</small>
          </div>
        </div>
        <div class="field-group">
          <label for="keg-proker-id">Program Kerja Induk</label>
          <select id="keg-proker-id" required>
            <option value="">Pilih Program Kerja...</option>
            ${state.internalProker
              .map(
                (p) =>
                  `<option value="${escapeHtml(p.id)}" data-dept-id="${escapeHtml(p.department_id)}">${escapeHtml(p.nama_proker)} (${escapeHtml(p.kode_departemen)})</option>`,
              )
              .join("")}
          </select>
        </div>
        <div class="field-group">
          <label for="keg-nama">Nama Kegiatan</label>
          <input type="text" id="keg-nama" placeholder="Mis. Seminar Kewirausahaan" required />
        </div>
        <div class="form-row">
          <div class="field-group">
            <label for="keg-desc">Deskripsi</label>
            <input type="text" id="keg-desc" placeholder="Deskripsi singkat" required />
          </div>
          <div class="field-group">
            <label for="keg-tujuan">Tujuan</label>
            <input type="text" id="keg-tujuan" placeholder="Tujuan kegiatan" required />
          </div>
        </div>
        <div class="form-row">
          <div class="field-group">
            <label for="keg-mulai">Tanggal Mulai</label>
            <input type="date" id="keg-mulai" required />
          </div>
          <div class="field-group">
            <label for="keg-selesai">Tanggal Selesai</label>
            <input type="date" id="keg-selesai" required />
          </div>
        </div>
        <div class="field-group">
          <label for="keg-lokasi">Lokasi</label>
          <input type="text" id="keg-lokasi" placeholder="Mis. Auditorium UPJ" required />
        </div>
        <button class="btn btn-primary btn-block" type="submit">Simpan Kegiatan (DRAFT)</button>
      </form>

      <form id="form-anggaran" class="card form-card form-stack">
        <div class="form-card-head">
          <span class="step-badge step-accent">03</span>
          <div>
            <h3>Input Item RAB & Realisasi</h3>
            <small class="muted">Kode fitur F-04</small>
          </div>
        </div>
        <div class="field-group">
          <label for="ang-keg-id">Kegiatan</label>
          <select id="ang-keg-id" required>
            <option value="">Pilih Kegiatan...</option>
            ${state.internalKegiatan
              .map(
                (k) =>
                  `<option value="${escapeHtml(k.id)}">${escapeHtml(k.nama_kegiatan)} (${escapeHtml(k.status_publikasi)})</option>`,
              )
              .join("")}
          </select>
        </div>
        <div class="form-row">
          <div class="field-group">
            <label for="ang-kategori">Kategori</label>
            <input type="text" id="ang-kategori" placeholder="Mis. Produksi Merchandise" required />
          </div>
          <div class="field-group">
            <label for="ang-item">Pos Anggaran</label>
            <input type="text" id="ang-item" placeholder="Mis. Cetak Lanyard" required />
          </div>
        </div>
        <div class="form-row">
          <div class="field-group">
            <label for="ang-rab">Nominal RAB (Rp)</label>
            <input type="number" id="ang-rab" min="0" placeholder="0" required />
          </div>
          <div class="field-group">
            <label for="ang-real">Realisasi (Rp)</label>
            <input type="number" id="ang-real" min="0" placeholder="0" required />
          </div>
        </div>
        <div class="field-group">
          <label for="ang-ket">Keterangan / Nomor Nota</label>
          <input type="text" id="ang-ket" placeholder="Opsional" />
        </div>
        <button class="btn btn-accent btn-block" type="submit">Simpan Item Anggaran</button>
      </form>

      <form id="form-dok" class="card form-card form-stack">
        <div class="form-card-head">
          <span class="step-badge step-accent">04</span>
          <div>
            <h3>Unggah Bukti Nota / LPJ</h3>
            <small class="muted">Kode fitur F-05 · PDF, JPG, PNG, WEBP, DOCX</small>
          </div>
        </div>
        <div class="field-group">
          <label for="dok-keg-id">Kegiatan</label>
          <select id="dok-keg-id" required>
            <option value="">Pilih Kegiatan...</option>
            ${state.internalKegiatan
              .map(
                (k) =>
                  `<option value="${escapeHtml(k.id)}">${escapeHtml(k.nama_kegiatan)}</option>`,
              )
              .join("")}
          </select>
        </div>
        <div class="field-group">
          <label for="dok-jenis">Jenis Dokumen</label>
          <select id="dok-jenis">
            <option value="lpj_keuangan">LPJ Keuangan</option>
            <option value="laporan_pelaksanaan">Laporan Pelaksanaan</option>
            <option value="foto_kegiatan">Foto Kegiatan</option>
            <option value="dokumen_pendukung">Dokumen Pendukung / Nota</option>
          </select>
        </div>
        <div class="field-group">
          <label for="dok-judul">Judul Dokumen</label>
          <input type="text" id="dok-judul" placeholder="Mis. LPJ & Nota Konsumsi" required />
        </div>
        <div class="field-group">
          <label for="dok-file">Pilih Berkas</label>
          <input type="file" id="dok-file" accept=".jpg,.jpeg,.png,.webp,.pdf,.docx" required />
        </div>
        <button class="btn btn-accent btn-block" type="submit">Upload Dokumentasi</button>
      </form>
    </div>
  `;
}

function renderKegiatanTable(state, canManage, canReview) {
  return `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Kegiatan & Proker</th>
            <th>Departemen</th>
            <th class="text-right">RAB</th>
            <th class="text-right">Realisasi</th>
            <th>Status & Catatan</th>
            <th class="text-right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          ${
            state.internalKegiatan.length === 0
              ? `<tr><td colspan="6" class="empty-cell">Belum ada data kegiatan internal.</td></tr>`
              : state.internalKegiatan
                  .map(
                    (k) => `
                    <tr>
                      <td>
                        <div class="cell-title">${escapeHtml(k.nama_kegiatan)}</div>
                        <div class="cell-sub">Proker: ${escapeHtml(k.nama_proker)}</div>
                      </td>
                      <td>
                        <span class="${getDeptBadgeClass(k.kode_departemen)}">${escapeHtml(k.kode_departemen)}</span>
                        <div class="cell-sub">${escapeHtml(k.nama_departemen)}</div>
                      </td>
                      <td class="text-right mono">${formatRp(k.total_rab)}</td>
                      <td class="text-right mono cell-strong">${formatRp(k.total_realisasi)}</td>
                      <td>
                        <span class="badge badge-${escapeHtml(k.status_publikasi)}">${escapeHtml(k.status_publikasi.replace(/_/g, " "))}</span>
                        ${k.catatan_revisi ? `<div class="revision-note">${escapeHtml(k.catatan_revisi)}</div>` : ""}
                      </td>
                      <td class="text-right">
                        <div class="action-group action-end">
                          ${
                            canManage &&
                            ["draft", "revisi"].includes(k.status_publikasi)
                              ? `<button class="btn btn-primary btn-sm btn-submit-approval" data-id="${escapeHtml(k.id)}" type="button">Ajukan</button>`
                              : ""
                          }
                          ${
                            canReview &&
                            k.status_publikasi === "menunggu_persetujuan"
                              ? `
                                <button class="btn btn-success btn-sm btn-approve" data-id="${escapeHtml(k.id)}" type="button">Setujui</button>
                                <button class="btn btn-warning btn-sm btn-revise" data-id="${escapeHtml(k.id)}" type="button">Revisi</button>
                              `
                              : ""
                          }
                          <button class="btn btn-soft btn-sm btn-manage" data-id="${escapeHtml(k.id)}" type="button">Kelola</button>
                          ${
                            canManage && ["draft", "revisi"].includes(k.status_publikasi)
                              ? `<button class="btn btn-soft btn-sm btn-edit-kegiatan" data-id="${escapeHtml(k.id)}" type="button">Edit</button>`
                              : ""
                          }
                          ${
                            canManage && (["draft", "revisi"].includes(k.status_publikasi) || state.user.role === "bph")
                              ? `<button class="btn btn-soft-danger btn-sm btn-del-kegiatan" data-id="${escapeHtml(k.id)}" data-status="${escapeHtml(k.status_publikasi)}" type="button">Hapus</button>`
                              : ""
                          }
                          <button class="btn btn-soft btn-sm btn-history" data-id="${escapeHtml(k.id)}" data-title="${escapeHtml(k.nama_kegiatan)}" type="button">Riwayat</button>
                        </div>
                      </td>
                    </tr>
                  `,
                  )
                  .join("")
          }
        </tbody>
      </table>
    </div>
  `;
}

function renderHistoryBox(state) {
  if (state.history.length === 0) return "";
  const titleSuffix = state.historyTitle
    ? ` · ${escapeHtml(state.historyTitle)}`
    : "";

  return `
    <div class="history-box">
      <div class="history-head">Log Audit Trail Persetujuan (F-06 / US-04)${titleSuffix}</div>
      <ul class="timeline">
        ${state.history
          .map(
            (h) => `
              <li class="timeline-item">
                <span class="timeline-dot" aria-hidden="true"></span>
                <div class="timeline-body">
                  <div class="timeline-meta">
                    <span class="timeline-action">${escapeHtml(h.aksi)}</span>
                    <span class="mono muted">${escapeHtml(formatDateTime(h.created_at))}</span>
                  </div>
                  <div class="timeline-text">
                    <strong>${escapeHtml(h.pelaku_nama)}</strong> (${escapeHtml(h.pelaku_role.replace(/_/g, " "))}) — ${escapeHtml(h.ringkasan_perubahan)}
                  </div>
                </div>
              </li>
            `,
          )
          .join("")}
      </ul>
    </div>
  `;
}

function renderRegisterUserForm(departemen) {
  return `
    <form id="form-register-user" class="card form-card form-stack">
      <div class="form-card-head">
        <span class="step-badge step-dark">05</span>
        <div>
          <h3>Tambah Akun Pengurus Baru</h3>
          <small class="muted">Khusus BPH & Koordinator Mahasiswa</small>
        </div>
      </div>

      <div class="form-row">
        <div class="field-group">
          <label for="reg-nim">NIM</label>
          <input type="text" id="reg-nim" placeholder="Mis. 2025071099" required />
        </div>
        <div class="field-group">
          <label for="reg-nama">Nama Lengkap</label>
          <input type="text" id="reg-nama" placeholder="Nama lengkap pengurus" required />
        </div>
      </div>

      <div class="form-row">
        <div class="field-group">
          <label for="reg-email">Email</label>
          <input type="email" id="reg-email" placeholder="nama@himaforka.upj.ac.id" required />
        </div>
        <div class="field-group">
          <label for="reg-pass">Password (min. 8 karakter)</label>
          <input type="password" id="reg-pass" placeholder="Minimal 8 karakter" minlength="8" required />
        </div>
      </div>

      <div class="form-row">
        <div class="field-group">
          <label for="reg-role">Peran / Role</label>
          <select id="reg-role" required>
            <option value="kepala_departemen">Kepala Departemen</option>
            <option value="bph">BPH</option>
            <option value="koordinator_mahasiswa">Koordinator Mahasiswa</option>
          </select>
        </div>
        <div class="field-group">
          <label for="reg-dept">Departemen</label>
          <select id="reg-dept" required>
            <option value="">Pilih Departemen...</option>
            ${departemen
              .map(
                (d) =>
                  `<option value="${escapeHtml(d.id)}">${escapeHtml(d.nama_departemen)} (${escapeHtml(d.kode_departemen)})</option>`,
              )
              .join("")}
          </select>
        </div>
      </div>

      <div>
        <button class="btn btn-primary" type="submit">Buat Akun Baru</button>
      </div>
    </form>
  `;
}
