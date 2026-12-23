// Komponen navigasi atas (glassmorphic) & banner notifikasi alert

import { escapeHtml } from "../utils/format.js";

function getInitials(name) {
  return String(name || "U")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export function renderNavbar(state) {
  const user = state.user;

  return `
    <header class="navbar">
      <div class="navbar-inner">
        <div class="brand-group">
          <div class="brand-mark" aria-hidden="true">FT</div>
          <div>
            <div class="brand">Forka<span>Track</span></div>
            <div class="subtitle">Transparansi Program Kerja & Anggaran · HIMAFORKA UPJ</div>
          </div>
        </div>

        <nav class="nav-actions" aria-label="Navigasi utama">
          <div class="nav-pills">
            <button class="nav-pill ${state.view === "public" ? "is-active" : ""}" id="nav-public" type="button">
              Portal Publik
            </button>
            ${
              user
                ? `<button class="nav-pill ${state.view === "dashboard" ? "is-active" : ""}" id="nav-dashboard" type="button">
                    Dashboard
                  </button>`
                : `<button class="nav-pill ${state.view === "login" ? "is-active" : ""}" id="nav-login" type="button">
                    Login Pengurus
                  </button>`
            }
          </div>

          ${
            user
              ? `
                <div class="user-chip">
                  <span class="user-avatar" aria-hidden="true">${escapeHtml(getInitials(user.nama_lengkap))}</span>
                  <div class="user-chip-meta">
                    <span class="user-chip-name">${escapeHtml(user.nama_lengkap)}</span>
                    <span class="user-chip-role">${escapeHtml(user.role.replace(/_/g, " "))}${user.kode_departemen ? ` · ${escapeHtml(user.kode_departemen)}` : ""}</span>
                  </div>
                </div>
                <button class="btn btn-soft-danger btn-sm" id="btn-logout" type="button">Keluar</button>
              `
              : ""
          }
        </nav>
      </div>
    </header>
  `;
}

export function renderNotice(notice) {
  if (!notice) return "";
  const isError = notice.type === "error";
  const icon = isError
    ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`
    : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;

  return `
    <div class="alert ${isError ? "alert-error" : "alert-info"}" role="status">
      <span class="alert-icon">${icon}</span>
      <span>${escapeHtml(notice.text)}</span>
    </div>
  `;
}
