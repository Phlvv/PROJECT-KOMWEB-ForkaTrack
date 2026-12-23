// Kumpulan pemanggilan endpoint REST API backend ForkaTrack

import { apiRequest } from "./client.js";

// --- Endpoint Publik ---
export function fetchPublicDashboard() {
  return apiRequest("/public/dashboard");
}

export function fetchPublicKegiatan(filters) {
  const params = new URLSearchParams();
  if (filters.departemen) params.set("departemen", filters.departemen);
  if (filters.status) params.set("status", filters.status);
  if (filters.search) params.set("search", filters.search);
  return apiRequest(`/public/kegiatan?${params.toString()}`);
}

export function fetchKegiatanDetail(kegiatanId) {
  return apiRequest(`/public/kegiatan/${kegiatanId}`);
}

// --- Endpoint Autentikasi ---
export function loginRequest(identifier, password) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ identifier, password }),
  });
}

export function registerUserRequest(payload) {
  return apiRequest("/users", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// --- Endpoint Internal (wajib token JWT) ---
export function fetchInternalProker() {
  return apiRequest("/proker");
}

export function fetchInternalKegiatan() {
  return apiRequest("/kegiatan");
}

export function createProker(payload) {
  return apiRequest("/proker", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function createKegiatan(payload) {
  return apiRequest("/kegiatan", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function createAnggaran(kegiatanId, payload) {
  return apiRequest(`/anggaran/kegiatan/${kegiatanId}`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function uploadDokumentasi(kegiatanId, formData) {
  return apiRequest(`/dokumentasi/kegiatan/${kegiatanId}`, {
    method: "POST",
    body: formData,
  });
}

export function submitApproval(kegiatanId) {
  return apiRequest(`/approval/submit/${kegiatanId}`, {
    method: "POST",
  });
}

export function reviewApproval(kegiatanId, payload) {
  return apiRequest(`/approval/review/${kegiatanId}`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchApprovalHistory(kegiatanId) {
  return apiRequest(`/approval/riwayat/${kegiatanId}`);
}

// --- Tahap 3: kelola data & akun ---
export function fetchKegiatanInternalDetail(id) {
  return apiRequest(`/kegiatan/${id}`);
}
export function updateProker(id, payload) {
  return apiRequest(`/proker/${id}`, { method: "PUT", body: JSON.stringify(payload) });
}
export function deleteProker(id) {
  return apiRequest(`/proker/${id}`, { method: "DELETE" });
}
export function updateKegiatan(id, payload) {
  return apiRequest(`/kegiatan/${id}`, { method: "PUT", body: JSON.stringify(payload) });
}
export function deleteKegiatan(id) {
  return apiRequest(`/kegiatan/${id}`, { method: "DELETE" });
}
export function deleteAnggaran(id) {
  return apiRequest(`/anggaran/${id}`, { method: "DELETE" });
}
export function deleteDokumen(id) {
  return apiRequest(`/dokumentasi/${id}`, { method: "DELETE" });
}
export function fetchUsers() {
  return apiRequest("/users");
}
export function setUserActive(id, is_active) {
  return apiRequest(`/users/${id}/aktif`, { method: "PATCH", body: JSON.stringify({ is_active }) });
}
