import { query, withTransaction } from '../config/db.js';
import { ANGGARAN_QUERIES } from '../queries/anggaranQueries.js';
import { KEGIATAN_QUERIES } from '../queries/prokerKegiatanQueries.js';
import { APPROVAL_HISTORY_QUERIES } from '../queries/approvalHistoryQueries.js';

export async function addAnggaranItem(req, res, next) {
  try {
    const kegiatanId = parseInt(req.params.kegiatanId, 10);
    const kegRes = await query(KEGIATAN_QUERIES.GET_KEGIATAN_BY_ID, [kegiatanId]);
    if (kegRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Kegiatan tidak ditemukan.' });
    }

    const kegiatan = kegRes.rows[0];
    if (req.user.role === 'kepala_departemen' && kegiatan.department_id !== req.user.department_id) {
      return res.status(403).json({
        success: false,
        message: 'Tidak berwenang mengelola anggaran departemen lain (403 Forbidden).'
      });
    }

    const { kategori_anggaran, nama_item, jumlah_rab, jumlah_realisasi, keterangan } = req.body;
    if (!kategori_anggaran || !nama_item || jumlah_rab === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Kategori, nama item, dan nominal RAB wajib diisi.'
      });
    }

    const rabNum = Number(jumlah_rab);
    const realisasiNum = jumlah_realisasi !== undefined ? Number(jumlah_realisasi) : 0;
    if (Number.isNaN(rabNum) || rabNum < 0 || Number.isNaN(realisasiNum) || realisasiNum < 0) {
      return res.status(400).json({
        success: false,
        message: 'Nominal RAB dan realisasi harus berupa angka >= 0.'
      });
    }

    const buktiUrl = req.file ? `/uploads/${req.file.filename}` : (req.body.dokumen_pendukung_url || null);

    const item = await withTransaction(async (client) => {
      const insertRes = await client.query(ANGGARAN_QUERIES.CREATE_ITEM, [
        kegiatanId,
        String(kategori_anggaran).trim(),
        String(nama_item).trim(),
        rabNum,
        realisasiNum,
        keterangan ? String(keterangan).trim() : null,
        buktiUrl,
        req.user.id
      ]);

      const created = insertRes.rows[0];
      await client.query(APPROVAL_HISTORY_QUERIES.INSERT_AUDIT_LOG, [
        kegiatanId,
        req.user.id,
        'ADD_ANGGARAN',
        `Menambahkan pos anggaran '${created.nama_item}' (RAB: Rp${created.jumlah_rab}, Realisasi: Rp${created.jumlah_realisasi})`,
        null,
        JSON.stringify(created)
      ]);

      return created;
    });

    return res.status(201).json({
      success: true,
      message: 'Pos RAB & realisasi berhasil ditambahkan.',
      data: item
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateAnggaranItem(req, res, next) {
  try {
    const itemId = parseInt(req.params.itemId, 10);
    const existingRes = await query(ANGGARAN_QUERIES.GET_ITEM_BY_ID, [itemId]);
    if (existingRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Item anggaran tidak ditemukan.' });
    }

    const existing = existingRes.rows[0];
    if (req.user.role === 'kepala_departemen' && existing.department_id !== req.user.department_id) {
      return res.status(403).json({
        success: false,
        message: 'Tidak berwenang mengubah anggaran departemen lain (403 Forbidden).'
      });
    }

    const { kategori_anggaran, nama_item, jumlah_rab, jumlah_realisasi, keterangan } = req.body;
    const rabNum = Number(jumlah_rab ?? existing.jumlah_rab);
    const realisasiNum = Number(jumlah_realisasi ?? existing.jumlah_realisasi);
    const buktiUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const updated = await withTransaction(async (client) => {
      const updRes = await client.query(ANGGARAN_QUERIES.UPDATE_ITEM, [
        itemId,
        String(kategori_anggaran || existing.kategori_anggaran).trim(),
        String(nama_item || existing.nama_item).trim(),
        rabNum,
        realisasiNum,
        keterangan !== undefined ? String(keterangan).trim() : existing.keterangan,
        buktiUrl
      ]);

      const newRow = updRes.rows[0];
      await client.query(APPROVAL_HISTORY_QUERIES.INSERT_AUDIT_LOG, [
        existing.kegiatan_id,
        req.user.id,
        'UPDATE_ANGGARAN',
        `Memperbarui anggaran '${newRow.nama_item}' (Selisih otomatis: Rp${newRow.selisih_anggaran})`,
        JSON.stringify(existing),
        JSON.stringify(newRow)
      ]);

      return newRow;
    });

    return res.json({
      success: true,
      message: 'Item anggaran berhasil diperbarui.',
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}
