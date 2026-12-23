import { query, withTransaction } from '../config/db.js';
import { KEGIATAN_QUERIES } from '../queries/prokerKegiatanQueries.js';
import { APPROVAL_HISTORY_QUERIES } from '../queries/approvalHistoryQueries.js';
import { ANGGARAN_QUERIES } from '../queries/anggaranQueries.js';
import { DOKUMENTASI_QUERIES } from '../queries/dokumentasiQueries.js';

export async function listInternalKegiatan(req, res, next) {
  try {
    const departmentFilter = req.user.role === 'kepala_departemen'
      ? req.user.department_id
      : (req.query.department_id ? parseInt(req.query.department_id, 10) : null);

    const statusPublikasi = req.query.status_publikasi ? String(req.query.status_publikasi).trim() : null;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const offset = (page - 1) * limit;

    const result = await query(KEGIATAN_QUERIES.LIST_INTERNAL_KEGIATAN, [
      departmentFilter,
      statusPublikasi,
      limit,
      offset
    ]);

    return res.json({ success: true, data: result.rows });
  } catch (error) {
    return next(error);
  }
}

export async function getInternalKegiatanDetail(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const kegResult = await query(KEGIATAN_QUERIES.GET_KEGIATAN_BY_ID, [id]);
    if (kegResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Kegiatan tidak ditemukan.' });
    }

    const kegiatan = kegResult.rows[0];
    if (req.user.role === 'kepala_departemen' && kegiatan.department_id !== req.user.department_id) {
      return res.status(403).json({
        success: false,
        message: 'Kepala Departemen hanya dapat mengakses kegiatan departemennya sendiri (403 Forbidden).'
      });
    }

    const [anggaran, ringkasan, dokumentasi, riwayat] = await Promise.all([
      query(ANGGARAN_QUERIES.LIST_BY_KEGIATAN, [id]),
      query(ANGGARAN_QUERIES.GET_SUMMARY_BY_KEGIATAN, [id]),
      query(DOKUMENTASI_QUERIES.LIST_BY_KEGIATAN, [id]),
      query(APPROVAL_HISTORY_QUERIES.LIST_AUDIT_BY_KEGIATAN, [id])
    ]);

    return res.json({
      success: true,
      data: {
        kegiatan,
        ringkasan_anggaran: ringkasan.rows[0],
        rincian_anggaran: anggaran.rows,
        dokumentasi: dokumentasi.rows,
        riwayat_perubahan: riwayat.rows
      }
    });
  } catch (error) {
    return next(error);
  }
}

export async function createKegiatan(req, res, next) {
  try {
    const {
      program_kerja_id,
      department_id,
      nama_kegiatan,
      deskripsi,
      tujuan,
      tanggal_mulai,
      tanggal_selesai,
      lokasi,
      status_pelaksanaan
    } = req.body;

    if (!program_kerja_id || !nama_kegiatan || !deskripsi || !tujuan || !tanggal_mulai || !tanggal_selesai || !lokasi) {
      return res.status(400).json({
        success: false,
        message: 'Seluruh field wajib kegiatan harus diisi lengkap (US-02).'
      });
    }

    const targetDeptId = req.user.role === 'kepala_departemen'
      ? req.user.department_id
      : parseInt(department_id || req.user.department_id, 10);

    const created = await withTransaction(async (client) => {
      const insertRes = await client.query(KEGIATAN_QUERIES.CREATE_KEGIATAN, [
        parseInt(program_kerja_id, 10),
        targetDeptId,
        req.user.id,
        String(nama_kegiatan).trim(),
        String(deskripsi).trim(),
        String(tujuan).trim(),
        tanggal_mulai,
        tanggal_selesai,
        String(lokasi).trim(),
        status_pelaksanaan || 'direncanakan'
      ]);

      const newRow = insertRes.rows[0];
      await client.query(APPROVAL_HISTORY_QUERIES.INSERT_AUDIT_LOG, [
        newRow.id,
        req.user.id,
        'CREATE_KEGIATAN',
        `Membuat draft kegiatan baru: ${newRow.nama_kegiatan}`,
        null,
        JSON.stringify(newRow)
      ]);

      return newRow;
    });

    return res.status(201).json({
      success: true,
      message: 'Kegiatan berhasil disimpan sebagai draft.',
      data: created
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateKegiatan(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const existingRes = await query(KEGIATAN_QUERIES.GET_KEGIATAN_BY_ID, [id]);
    if (existingRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Kegiatan tidak ditemukan.' });
    }

    const existing = existingRes.rows[0];
    if (req.user.role === 'kepala_departemen' && existing.department_id !== req.user.department_id) {
      return res.status(403).json({
        success: false,
        message: 'Anda hanya dapat mengubah kegiatan milik departemen Anda sendiri (403 Forbidden).'
      });
    }

    const {
      nama_kegiatan,
      deskripsi,
      tujuan,
      tanggal_mulai,
      tanggal_selesai,
      lokasi,
      status_pelaksanaan
    } = req.body;

    if (!nama_kegiatan || !deskripsi || !tujuan || !tanggal_mulai || !tanggal_selesai || !lokasi) {
      return res.status(400).json({
        success: false,
        message: 'Field wajib kegiatan tidak boleh kosong.'
      });
    }

    const updated = await withTransaction(async (client) => {
      const updRes = await client.query(KEGIATAN_QUERIES.UPDATE_KEGIATAN, [
        id,
        String(nama_kegiatan).trim(),
        String(deskripsi).trim(),
        String(tujuan).trim(),
        tanggal_mulai,
        tanggal_selesai,
        String(lokasi).trim(),
        status_pelaksanaan || existing.status_pelaksanaan
      ]);

      const newRow = updRes.rows[0];
      await client.query(APPROVAL_HISTORY_QUERIES.INSERT_AUDIT_LOG, [
        id,
        req.user.id,
        'UPDATE_KEGIATAN',
        `Memperbarui informasi kegiatan: ${newRow.nama_kegiatan}`,
        JSON.stringify(existing),
        JSON.stringify(newRow)
      ]);

      return newRow;
    });

    return res.json({
      success: true,
      message: 'Data kegiatan berhasil diperbarui dan dicatat dalam riwayat perubahan.',
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteKegiatan(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const existingRes = await query(KEGIATAN_QUERIES.GET_KEGIATAN_BY_ID, [id]);
    if (existingRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Kegiatan tidak ditemukan.' });
    }

    const existing = existingRes.rows[0];
    if (req.user.role === 'kepala_departemen' && existing.department_id !== req.user.department_id) {
      return res.status(403).json({
        success: false,
        message: 'Anda hanya dapat menghapus kegiatan milik departemen Anda sendiri (403 Forbidden).'
      });
    }

    await query(KEGIATAN_QUERIES.DELETE_KEGIATAN, [id]);
    return res.json({
      success: true,
      message: `Kegiatan '${existing.nama_kegiatan}' berhasil dihapus.`
    });
  } catch (error) {
    return next(error);
  }
}
