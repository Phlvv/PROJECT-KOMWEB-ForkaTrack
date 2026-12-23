import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { query, withTransaction } from '../config/db.js';
import { ANGGARAN_QUERIES } from '../queries/anggaranQueries.js';
import { DOKUMENTASI_QUERIES } from '../queries/dokumentasiQueries.js';
import { APPROVAL_HISTORY_QUERIES } from '../queries/approvalHistoryQueries.js';

const ROLES = ['kepala_departemen', 'bph', 'koordinator_mahasiswa'];
const fail = (res, code, message) => res.status(code).json({ success: false, message });
const sameDept = (req, deptId) =>
  req.user.role !== 'kepala_departemen' || req.user.department_id === deptId;

function removeFile(url) {
  if (!url || !url.startsWith('/uploads/')) return;
  const file = path.resolve('uploads', path.basename(url));
  fs.unlink(file, () => {});
}

/* ---------- Program kerja: ubah & hapus ---------- */
export async function updateProker(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const cur = await query('SELECT * FROM program_kerja WHERE id = $1', [id]);
    if (!cur.rows.length) return fail(res, 404, 'Program kerja tidak ditemukan.');
    if (!sameDept(req, cur.rows[0].department_id)) return fail(res, 403, 'Tidak berwenang mengubah program kerja departemen lain (403 Forbidden).');
    const { nama_proker, deskripsi, tujuan, periode_tahun } = req.body;
    if (!nama_proker || !deskripsi || !tujuan) return fail(res, 400, 'Nama program kerja, deskripsi, dan tujuan wajib diisi.');
    const r = await query(
      `UPDATE program_kerja SET nama_proker=$2, deskripsi=$3, tujuan=$4, periode_tahun=COALESCE($5, periode_tahun)
       WHERE id=$1 RETURNING *`,
      [id, String(nama_proker).trim(), String(deskripsi).trim(), String(tujuan).trim(), periode_tahun || null]
    );
    return res.json({ success: true, message: 'Program kerja berhasil diperbarui.', data: r.rows[0] });
  } catch (e) { return next(e); }
}

export async function deleteProker(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const cur = await query('SELECT * FROM program_kerja WHERE id = $1', [id]);
    if (!cur.rows.length) return fail(res, 404, 'Program kerja tidak ditemukan.');
    if (!sameDept(req, cur.rows[0].department_id)) return fail(res, 403, 'Tidak berwenang menghapus program kerja departemen lain (403 Forbidden).');
    const cnt = await query('SELECT COUNT(*)::int AS n FROM kegiatan WHERE program_kerja_id = $1', [id]);
    if (cnt.rows[0].n > 0) return fail(res, 409, 'Program kerja masih memiliki kegiatan. Hapus kegiatannya terlebih dahulu (409 Conflict).');
    await query('DELETE FROM program_kerja WHERE id = $1', [id]);
    return res.json({ success: true, message: 'Program kerja berhasil dihapus.' });
  } catch (e) { return next(e); }
}

/* ---------- Anggaran: hapus ---------- */
export async function deleteAnggaranItem(req, res, next) {
  try {
    const itemId = parseInt(req.params.itemId, 10);
    const cur = await query(ANGGARAN_QUERIES.GET_ITEM_BY_ID, [itemId]);
    if (!cur.rows.length) return fail(res, 404, 'Item anggaran tidak ditemukan.');
    const item = cur.rows[0];
    if (!sameDept(req, item.department_id)) return fail(res, 403, 'Tidak berwenang menghapus anggaran departemen lain (403 Forbidden).');
    const keg = await query('SELECT status_publikasi FROM kegiatan WHERE id = $1', [item.kegiatan_id]);
    if (['menunggu_persetujuan', 'disetujui'].includes(keg.rows[0].status_publikasi)) {
      return fail(res, 409, 'Kegiatan sedang menunggu atau sudah disetujui, sehingga anggaran tidak dapat dihapus (409 Conflict).');
    }
    await withTransaction(async (client) => {
      await client.query(ANGGARAN_QUERIES.DELETE_ITEM, [itemId]);
      await client.query(APPROVAL_HISTORY_QUERIES.INSERT_AUDIT_LOG, [
        item.kegiatan_id, req.user.id, 'DELETE_ANGGARAN',
        `Menghapus pos anggaran '${item.nama_item}'`, JSON.stringify(item), null,
      ]);
    });
    removeFile(item.dokumen_pendukung_url);
    return res.json({ success: true, message: 'Item anggaran berhasil dihapus.' });
  } catch (e) { return next(e); }
}

/* ---------- Dokumentasi: daftar & hapus ---------- */
export async function listDokumentasi(req, res, next) {
  try {
    const r = await query(DOKUMENTASI_QUERIES.LIST_BY_KEGIATAN, [parseInt(req.params.kegiatanId, 10)]);
    return res.json({ success: true, data: r.rows });
  } catch (e) { return next(e); }
}

export async function deleteDokumentasi(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const cur = await query(DOKUMENTASI_QUERIES.GET_BY_ID, [id]);
    if (!cur.rows.length) return fail(res, 404, 'Dokumen tidak ditemukan.');
    const doc = cur.rows[0];
    if (!sameDept(req, doc.department_id)) return fail(res, 403, 'Tidak berwenang menghapus dokumen departemen lain (403 Forbidden).');
    await withTransaction(async (client) => {
      await client.query(DOKUMENTASI_QUERIES.DELETE_DOKUMENTASI, [id]);
      await client.query(APPROVAL_HISTORY_QUERIES.INSERT_AUDIT_LOG, [
        doc.kegiatan_id, req.user.id, 'DELETE_DOKUMENTASI',
        `Menghapus dokumen '${doc.judul_dokumen}'`, JSON.stringify(doc), null,
      ]);
    });
    removeFile(doc.file_url);
    return res.json({ success: true, message: 'Dokumen berhasil dihapus.' });
  } catch (e) { return next(e); }
}

/* ---------- Akun pengurus ---------- */
export async function listUsers(_req, res, next) {
  try {
    const r = await query(
      `SELECT u.id, u.nim, u.nama_lengkap, u.email, u.role, u.is_active, u.department_id, d.nama_departemen
       FROM users u LEFT JOIN departments d ON d.id = u.department_id ORDER BY u.created_at DESC`
    );
    return res.json({ success: true, data: r.rows });
  } catch (e) { return next(e); }
}

export async function createUser(req, res, next) {
  try {
    const { nim, nama_lengkap, email, password, role, department_id } = req.body;
    if (!nim || !nama_lengkap || !email || !password || !role) return fail(res, 400, 'NIM, nama, email, password, dan peran wajib diisi.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) return fail(res, 400, 'Format email tidak valid.');
    if (String(password).length < 8) return fail(res, 400, 'Password minimal 8 karakter.');
    if (!ROLES.includes(role)) return fail(res, 400, 'Peran tidak valid.');
    const dept = department_id ? parseInt(department_id, 10) : null;
    if (role === 'kepala_departemen' && !dept) return fail(res, 400, 'Kepala Departemen wajib memiliki departemen.');
    const hash = await bcrypt.hash(String(password), 10);
    try {
      const r = await query(
        `INSERT INTO users (department_id, nim, nama_lengkap, email, password_hash, role)
         VALUES ($1,$2,$3,$4,$5,$6) RETURNING id, nim, nama_lengkap, email, role, department_id, is_active`,
        [role === 'kepala_departemen' ? dept : null, String(nim).trim(), String(nama_lengkap).trim(), String(email).trim().toLowerCase(), hash, role]
      );
      return res.status(201).json({ success: true, message: 'Akun pengurus berhasil dibuat.', data: r.rows[0] });
    } catch (err) {
      if (err.code === '23505') return fail(res, 409, 'NIM atau email sudah terdaftar (409 Conflict).');
      throw err;
    }
  } catch (e) { return next(e); }
}

export async function setUserActive(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (id === req.user.id) return fail(res, 400, 'Anda tidak dapat menonaktifkan akun sendiri.');
    const aktif = req.body.is_active === true || req.body.is_active === 'true';
    const r = await query('UPDATE users SET is_active=$2 WHERE id=$1 RETURNING id, nama_lengkap, is_active', [id, aktif]);
    if (!r.rows.length) return fail(res, 404, 'Akun tidak ditemukan.');
    return res.json({ success: true, data: r.rows[0] });
  } catch (e) { return next(e); }
}
