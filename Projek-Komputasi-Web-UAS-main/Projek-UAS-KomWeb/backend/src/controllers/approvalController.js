import { query, withTransaction } from '../config/db.js';
import { APPROVAL_HISTORY_QUERIES } from '../queries/approvalHistoryQueries.js';
import { KEGIATAN_QUERIES } from '../queries/prokerKegiatanQueries.js';

export async function listPendingApprovals(_req, res, next) {
  try {
    const result = await query(APPROVAL_HISTORY_QUERIES.LIST_PENDING_REVIEWS);
    return res.json({ success: true, data: result.rows });
  } catch (error) {
    return next(error);
  }
}

export async function submitKegiatanForApproval(req, res, next) {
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
        message: 'Hanya Kepala Departemen terkait yang dapat mengajukan kegiatan ini (403 Forbidden).'
      });
    }

    const updated = await withTransaction(async (client) => {
      const updRes = await client.query(APPROVAL_HISTORY_QUERIES.SUBMIT_FOR_APPROVAL, [kegiatanId]);
      const newRow = updRes.rows[0];

      await client.query(APPROVAL_HISTORY_QUERIES.INSERT_AUDIT_LOG, [
        kegiatanId,
        req.user.id,
        'SUBMIT_PUBLIKASI',
        `Mengajukan kegiatan '${kegiatan.nama_kegiatan}' untuk verifikasi publikasi`,
        JSON.stringify({ status_publikasi: kegiatan.status_publikasi }),
        JSON.stringify({ status_publikasi: 'menunggu_persetujuan' })
      ]);

      return newRow;
    });

    return res.json({
      success: true,
      message: 'Kegiatan berhasil diajukan kepada BPH dan Koordinator Mahasiswa.',
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

export async function reviewKegiatan(req, res, next) {
  try {
    const kegiatanId = parseInt(req.params.kegiatanId, 10);
    const { keputusan, catatan_revisi } = req.body;

    if (!['disetujui', 'revisi'].includes(keputusan)) {
      return res.status(400).json({
        success: false,
        message: "Keputusan verifikasi harus bernilai 'disetujui' atau 'revisi'."
      });
    }

    if (keputusan === 'revisi' && (!catatan_revisi || !String(catatan_revisi).trim())) {
      return res.status(400).json({
        success: false,
        message: 'Catatan revisi wajib diisi ketika meminta revisi (US-03).'
      });
    }

    const kegRes = await query(KEGIATAN_QUERIES.GET_KEGIATAN_BY_ID, [kegiatanId]);
    if (kegRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Kegiatan tidak ditemukan.' });
    }

    const kegiatan = kegRes.rows[0];
    const updated = await withTransaction(async (client) => {
      const updRes = await client.query(APPROVAL_HISTORY_QUERIES.REVIEW_DECISION, [
        kegiatanId,
        keputusan,
        keputusan === 'revisi' ? String(catatan_revisi).trim() : null,
        req.user.id
      ]);

      const newRow = updRes.rows[0];
      const aksi = keputusan === 'disetujui' ? 'APPROVE_PUBLIKASI' : 'REQUEST_REVISION';
      const ringkasan = keputusan === 'disetujui'
        ? `Menyetujui publikasi kegiatan '${kegiatan.nama_kegiatan}'`
        : `Meminta revisi kegiatan '${kegiatan.nama_kegiatan}': ${String(catatan_revisi).trim()}`;

      await client.query(APPROVAL_HISTORY_QUERIES.INSERT_AUDIT_LOG, [
        kegiatanId,
        req.user.id,
        aksi,
        ringkasan,
        JSON.stringify({ status_publikasi: kegiatan.status_publikasi }),
        JSON.stringify({ status_publikasi: keputusan, catatan_revisi: newRow.catatan_revisi })
      ]);

      return newRow;
    });

    return res.json({
      success: true,
      message: keputusan === 'disetujui'
        ? 'Kegiatan telah disetujui dan tampil di dashboard publik.'
        : 'Permintaan revisi telah dikirim beserta catatan pemeriksaan.',
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

export async function getRiwayatPerubahan(req, res, next) {
  try {
    const kegiatanId = parseInt(req.params.kegiatanId, 10);
    const result = await query(APPROVAL_HISTORY_QUERIES.LIST_AUDIT_BY_KEGIATAN, [kegiatanId]);
    return res.json({ success: true, data: result.rows });
  } catch (error) {
    return next(error);
  }
}
