import { query } from '../config/db.js';
import { PROKER_QUERIES } from '../queries/prokerKegiatanQueries.js';

export async function listProker(req, res, next) {
  try {
    const departmentFilter = req.user.role === 'kepala_departemen'
      ? req.user.department_id
      : (req.query.department_id ? parseInt(req.query.department_id, 10) : null);

    const result = await query(PROKER_QUERIES.LIST_PROKER, [departmentFilter]);
    return res.json({ success: true, data: result.rows });
  } catch (error) {
    return next(error);
  }
}

export async function createProker(req, res, next) {
  try {
    const { nama_proker, deskripsi, tujuan, periode_tahun, department_id } = req.body;
    if (!nama_proker || !deskripsi || !tujuan) {
      return res.status(400).json({
        success: false,
        message: 'Nama program kerja, deskripsi, dan tujuan wajib diisi.'
      });
    }

    const targetDepartmentId = req.user.role === 'kepala_departemen'
      ? req.user.department_id
      : parseInt(department_id || req.user.department_id, 10);

    if (!targetDepartmentId) {
      return res.status(400).json({
        success: false,
        message: 'Departemen penyelenggara wajib ditentukan.'
      });
    }

    const result = await query(PROKER_QUERIES.CREATE_PROKER, [
      targetDepartmentId,
      req.user.id,
      String(nama_proker).trim(),
      String(deskripsi).trim(),
      String(tujuan).trim(),
      periode_tahun || '2026/2027'
    ]);

    return res.status(201).json({
      success: true,
      message: 'Program kerja berhasil ditambahkan.',
      data: result.rows[0]
    });
  } catch (error) {
    return next(error);
  }
}
