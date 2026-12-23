// Tampilan Portal Publik modern: hero dengan progress serapan, 4 KPI card, filter bar, tabel kegiatan, & detail RAB

import { BACKEND_ORIGIN } from "../api/client.js";
import { formatRp, escapeHtml, formatDate } from "../utils/format.js";

function calcPercent(realisasi, rab) {
  const numRab = Number(rab || 0);
  const numReal = Number(realisasi || 0);
  if (numRab <= 0) return 0;
  return Math.min(100, Math.round((numReal / numRab) * 100));
}

function getDeptBadgeClass(kode) {
  const k = String(kode || "").toUpperCase();
  if (["BPH", "VENTURA", "PSDM", "KOMINFO", "DEPRESI"].includes(k)) {
    return `dept-pill dept-${k.toLowerCase()}`;
  }
  return "dept-pill";
}

export function renderPublicView(state) {
  const r = state.ringkasan;
  const totalPct = calcPercent(r.total_realisasi_publik, r.total_rab_publik);
  const hasActiveFilter =
    state.filters.departemen || state.filters.status || state.filters.search;

  return `
    <section class="hero-banner">
      <div class="hero-content">
        <div class="hero-eyebrow">Portal Transparansi · Periode 2026/2027</div>
        <h1 class="hero-title">Akuntabilitas Program Kerja & Anggaran HIMAFORKA</h1>
        <p class="hero-desc">
          Pantau perencanaan, realisasi RAB, dan laporan pertanggungjawaban (LPJ) dari seluruh departemen resmi yang telah diverifikasi.
        </p>
      </div>
      <div class="hero-meter">
        <div class="hero-meter-head">
          <span>Tingkat Serapan Anggaran</span>
          <strong class="mono">${totalPct}%</strong>
        </div>
        <div class="progress-track progress-track-dark">
          <div class="progress-fill" style="width:${totalPct}%"></div>
        </div>
        <div class="hero-meter-foot">
          <span>${Number(r.total_proker_disetujui ?? 0)} Proker Disetujui</span>
          <span>${Number(r.total_kegiatan_selesai ?? 0)} Kegiatan Selesai</span>
        </div>
      </div>
    </section>

    <div class="stats-grid">
      <div class="stat-box">
        <div class="stat-top">
          <span class="stat-label">Total RAB Terpublikasi</span>
          <span class="stat-icon icon-blue" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
          </span>
        </div>
        <div class="stat-value mono">${formatRp(r.total_rab_publik)}</div>
        <div class="stat-foot">Plafon anggaran kegiatan disetujui</div>
      </div>

      <div class="stat-box">
        <div class="stat-top">
          <span class="stat-label">Total Realisasi</span>
          <span class="stat-icon icon-emerald" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
          </span>
        </div>
        <div class="stat-value mono">${formatRp(r.total_realisasi_publik)}</div>
        <div class="stat-foot">${totalPct}% dari total RAB terpublikasi</div>
      </div>

      <div class="stat-box">
        <div class="stat-top">
          <span class="stat-label">Selisih / Sisa Anggaran</span>
          <span class="stat-icon icon-indigo" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          </span>
        </div>
        <div class="stat-value mono">${formatRp(r.total_selisih_publik)}</div>
        <div class="stat-foot">Efisiensi & sisa dana belum terserap</div>
      </div>

      <div class="stat-box">
        <div class="stat-top">
          <span class="stat-label">Kegiatan Terpublikasi</span>
          <span class="stat-icon icon-amber" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          </span>
        </div>
        <div class="stat-value mono">${Number(r.total_kegiatan_disetujui ?? state.publicKegiatan.length)}</div>
        <div class="stat-foot">Dari ${state.departemen.length || 5} departemen aktif</div>
      </div>
    </div>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Daftar Program Kerja & Realisasi Anggaran</h2>
          <p class="card-subtitle">Hanya menampilkan kegiatan yang sudah lolos verifikasi BPH atau Koordinator Mahasiswa.</p>
        </div>
        <span class="count-chip">${state.publicKegiatan.length} Data</span>
      </div>

      <div class="filters">
        <select id="filter-dept" aria-label="Filter departemen">
          <option value="">Semua Departemen</option>
          ${state.departemen
            .map(
              (d) =>
                `<option value="${escapeHtml(d.kode_departemen)}" ${state.filters.departemen === d.kode_departemen ? "selected" : ""}>${escapeHtml(d.nama_departemen)} (${escapeHtml(d.kode_departemen)})</option>`,
            )
            .join("")}
        </select>

        <select id="filter-status" aria-label="Filter status pelaksanaan">
          <option value="">Semua Status</option>
          <option value="direncanakan" ${state.filters.status === "direncanakan" ? "selected" : ""}>Direncanakan</option>
          <option value="berjalan" ${state.filters.status === "berjalan" ? "selected" : ""}>Berjalan</option>
          <option value="selesai" ${state.filters.status === "selesai" ? "selected" : ""}>Selesai</option>
        </select>

        <div class="search-field">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" id="filter-search" placeholder="Cari program kerja atau kegiatan..." value="${escapeHtml(state.filters.search)}" />
        </div>

        <button class="btn btn-primary" id="btn-apply-filter" type="button">Filter</button>
        ${hasActiveFilter ? `<button class="btn btn-neutral" id="btn-reset-filter" type="button">Reset</button>` : ""}
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Departemen</th>
              <th>Kegiatan & Program Kerja</th>
              <th>Tanggal</th>
              <th class="text-right">RAB</th>
              <th class="text-right">Realisasi</th>
              <th>Status</th>
              <th class="text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${
              state.publicKegiatan.length === 0
                ? `<tr><td colspan="7" class="empty-cell">Belum ada kegiatan terpublikasi sesuai filter saat ini.</td></tr>`
                : state.publicKegiatan
                    .map((k) => {
                      const pct = calcPercent(k.total_realisasi, k.total_rab);
                      return `
                      <tr>
                        <td>
                          <span class="${getDeptBadgeClass(k.kode_departemen)}">${escapeHtml(k.kode_departemen)}</span>
                          <div class="cell-sub">${escapeHtml(k.nama_departemen)}</div>
                        </td>
                        <td>
                          <div class="cell-title">${escapeHtml(k.nama_kegiatan)}</div>
                          <div class="cell-sub">Proker: ${escapeHtml(k.nama_proker)}</div>
                        </td>
                        <td class="mono cell-date">${escapeHtml(formatDate(k.tanggal_mulai))}</td>
                        <td class="text-right mono">${formatRp(k.total_rab)}</td>
                        <td class="text-right">
                          <div class="mono cell-strong">${formatRp(k.total_realisasi)}</div>
                          <div class="mini-progress" title="Serapan ${pct}%">
                            <div class="progress-track">
                              <div class="progress-fill" style="width:${pct}%"></div>
                            </div>
                            <span>${pct}%</span>
                          </div>
                        </td>
                        <td>
                          <span class="badge badge-${escapeHtml(k.status_publikasi)}">${escapeHtml(k.status_publikasi.replace(/_/g, " "))}</span>
                        </td>
                        <td class="text-right">
                          <button class="btn btn-soft btn-sm btn-detail" data-id="${escapeHtml(k.id)}" type="button">Detail RAB</button>
                        </td>
                      </tr>
                    `;
                    })
                    .join("")
            }
          </tbody>
        </table>
      </div>
    </section>

    ${renderDetailSection(state.selectedDetail)}
  `;
}

function renderDetailSection(detail) {
  if (!detail) return "";
  const { kegiatan, rincian_anggaran = [], dokumentasi = [] } = detail;

  return `
    <section class="card detail-card">
      <div class="card-header">
        <div>
          <div class="detail-eyebrow">Rincian Transparansi Kegiatan</div>
          <h2 class="card-title">${escapeHtml(kegiatan.nama_kegiatan)}</h2>
        </div>
        <button class="btn btn-neutral btn-sm" id="btn-close-detail" type="button">Tutup Panel</button>
      </div>

      <div class="meta-chips">
        <span class="${getDeptBadgeClass(kegiatan.kode_departemen)}">${escapeHtml(kegiatan.nama_departemen)}</span>
        <span class="meta-chip">Proker: <strong>${escapeHtml(kegiatan.nama_proker)}</strong></span>
        <span class="meta-chip">Lokasi: <strong>${escapeHtml(kegiatan.lokasi || "-")}</strong></span>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Kategori</th>
              <th>Pos Anggaran</th>
              <th class="text-right">RAB</th>
              <th class="text-right">Realisasi</th>
              <th class="text-right">Selisih</th>
              <th>Keterangan</th>
            </tr>
          </thead>
          <tbody>
            ${
              rincian_anggaran.length === 0
                ? `<tr><td colspan="6" class="empty-cell">Belum ada rincian pos anggaran.</td></tr>`
                : rincian_anggaran
                    .map(
                      (a) => `
                      <tr>
                        <td><span class="cat-chip">${escapeHtml(a.kategori_anggaran)}</span></td>
                        <td class="cell-title">${escapeHtml(a.nama_item)}</td>
                        <td class="text-right mono">${formatRp(a.jumlah_rab)}</td>
                        <td class="text-right mono">${formatRp(a.jumlah_realisasi)}</td>
                        <td class="text-right mono">${formatRp(a.selisih_anggaran)}</td>
                        <td class="muted">${escapeHtml(a.keterangan || "-")}</td>
                      </tr>
                    `,
                    )
                    .join("")
            }
          </tbody>
        </table>
      </div>

      <div class="doc-section">
        <div class="doc-section-title">Lampiran Dokumentasi & LPJ</div>
        ${
          dokumentasi.length === 0
            ? '<p class="muted">Belum ada berkas terlampir.</p>'
            : `<div class="doc-chips">
                ${dokumentasi
                  .map(
                    (d) => `
                      <a class="doc-chip" href="${escapeHtml(BACKEND_ORIGIN + d.file_url)}" target="_blank" rel="noopener noreferrer">
                        <span class="doc-chip-type">${escapeHtml(d.jenis_dokumen.replace(/_/g, " "))}</span>
                        <span class="doc-chip-name">${escapeHtml(d.judul_dokumen)}</span>
                      </a>
                    `,
                  )
                  .join("")}
              </div>`
        }
      </div>
    </section>
  `;
}
