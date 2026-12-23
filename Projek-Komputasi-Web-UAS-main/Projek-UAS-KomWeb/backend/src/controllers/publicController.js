import { query } from '../config/db.js';
import { PUBLIC_QUERIES } from '../queries/publicQueries.js';
import { ANGGARAN_QUERIES } from '../queries/anggaranQueries.js';
import { DOKUMENTASI_QUERIES } from '../queries/dokumentasiQueries.js';

export async function getPublicDashboard(req, res, next) {
  try {
    const summaryResult = await query(PUBLIC_QUERIES.GET_DASHBOARD_SUMMARY);
    const deptResult = await query(PUBLIC_QUERIES.GET_DEPARTMENTS);

    return res.json({
      success: true,
      data: {
        ringkasan: summaryResult.rows[0],
        departemen: deptResult.rows
      }
    });
  } catch (error) {
    return next(error);
  }
}

export async function getPublicKegiatanList(req, res, next) {
  try {
    const departemen = req.query.departemen ? String(req.query.departemen).trim().toUpperCase() : null;
    const status = req.query.status ? String(req.query.status).trim().toLowerCase() : null;
    const search = req.query.search ? String(req.query.search).trim() : null;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const offset = (page - 1) * limit;

    const [listResult, countResult] = await Promise.all([
      query(PUBLIC_QUERIES.GET_APPROVED_KEGIATAN_LIST, [departemen, status, search, limit, offset]),
      query(PUBLIC_QUERIES.COUNT_APPROVED_KEGIATAN, [departemen, status, search])
    ]);

    const total = countResult.rows[0]?.total || 0;

    return res.json({
      success: true,
      data: listResult.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    return next(error);
  }
}

export async function getPublicKegiatanDetail(req, res, next) {
  try {
    const kegiatanId = parseInt(req.params.id, 10);
    if (Number.isNaN(kegiatanId)) {
      return res.status(400).json({ success: false, message: 'ID kegiatan tidak valid.' });
    }

    const detailResult = await query(PUBLIC_QUERIES.GET_APPROVED_KEGIATAN_BY_ID, [kegiatanId]);
    if (detailResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Kegiatan tidak ditemukan atau belum disetujui untuk publikasi.'
      });
    }

    const [anggaranItems, anggaranSummary, dokumentasi] = await Promise.all([
      query(ANGGARAN_QUERIES.LIST_BY_KEGIATAN, [kegiatanId]),
      query(ANGGARAN_QUERIES.GET_SUMMARY_BY_KEGIATAN, [kegiatanId]),
      query(DOKUMENTASI_QUERIES.LIST_BY_KEGIATAN, [kegiatanId])
    ]);

    return res.json({
      success: true,
      data: {
        kegiatan: detailResult.rows[0],
        ringkasan_anggaran: anggaranSummary.rows[0] || {
          total_rab: 0,
          total_realisasi: 0,
          total_selisih: 0,
          persentase_serapan: 0
        },
        rincian_anggaran: anggaranItems.rows,
        dokumentasi: dokumentasi.rows
      }
    });
  } catch (error) {
    return next(error);
  }
}
