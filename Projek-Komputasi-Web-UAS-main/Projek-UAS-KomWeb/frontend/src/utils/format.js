// Helper pemformatan teks, angka Rupiah, dan tanggal

export function formatRp(num) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(num || 0));
}

export function escapeHtml(val) {
  const map = {
    "&": "\x26amp;",
    "<": "\x26lt;",
    ">": "\x26gt;",
    '"': "\x26quot;",
    "'": "\x26#39;",
  };
  return String(val ?? "").replace(/[&<>"']/g, (ch) => map[ch]);
}

export function formatDate(val) {
  return String(val ?? "").slice(0, 10);
}

export function formatDateTime(val) {
  return new Date(val).toLocaleString("id-ID");
}
