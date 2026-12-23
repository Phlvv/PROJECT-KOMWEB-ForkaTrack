const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export const BACKEND_ORIGIN = API_BASE.replace(/\/api$/, "");

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("forkatrack_token");
  const headers = { ...(options.headers || {}) };

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `HTTP Error ${response.status}`);
  }
  return data;
}
