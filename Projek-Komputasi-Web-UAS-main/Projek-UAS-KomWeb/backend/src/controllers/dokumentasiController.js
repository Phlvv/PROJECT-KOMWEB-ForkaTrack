import { query, withTransaction } from '../config/db.js';
import { DOKUMENTASI_QUERIES } from '../queries/dokumentasiQueries.js';
import { KEGIATAN_QUERIES } from '../queries/prokerKegiatanQueries.js';
import { APPROVAL_HISTORY_QUERIES } from '../queries/approvalHistoryQueries.js';

export async function addDokumentasi(req, res, next) {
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
        message: 'Tidak berwenang mengunggah dokumentasi departemen lain (403 Forbidden).'
      });
    }

    const { jenis_dokumen, judul_dokumen, keterangan } = req.body;
    const fileUrl = req.file ? `/uploads/${req.file.filename}` : req.body.file_url;

    if (!jenis_dokumen || !judul_dokumen || !fileUrl) {
      return res.status(400).json({
        success: false,
        message: 'Jenis dokumen, judul dokumen, dan berkas/tautan wajib disediakan.'
      });
    }

    const doc = await withTransaction(async (client) => {
      const insRes = await client.query(DOKUMENTASI_QUERIES.CREATE_DOKUMENTASI, [
        kegiatanId,
        String(jenis_dokumen).trim(),
        String(judul_dokumen).trim(),
        fileUrl,
        keterangan ? String(keterangan).trim() : null,
        req.user.id
      ]);

      const created = insRes.rows[0];
      await client.query(APPROVAL_HISTORY_QUERIES.INSERT_AUDIT_LOG, [
        kegiatanId,
        req.user.id,
        'UPLOAD_DOKUMENTASI',
        `Mengunggah ${created.jenis_dokumen}: ${created.judul_dokumen}`,
        null,
        JSON.stringify(created)
      ]);

      return created;
    });

    return res.status(201).json({
      success: true,
      message: 'Dokumentasi kegiatan berhasil diunggah.',
      data: doc
    });
  } catch (error) {
    return next(error);
  }
}
