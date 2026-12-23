export const PUBLIC_QUERIES = {
  GET_DASHBOARD_SUMMARY: `
    SELECT
      (SELECT COUNT(*)::int FROM program_kerja WHERE status_publikasi = 'disetujui') AS total_proker_disetujui,
      (SELECT COUNT(*)::int FROM kegiatan WHERE status_publikasi = 'disetujui') AS total_kegiatan_disetujui,
      (SELECT COUNT(*)::int FROM kegiatan WHERE status_publikasi = 'disetujui' AND status_pelaksanaan = 'selesai') AS total_kegiatan_selesai,
      COALESCE(SUM(v.total_rab), 0)::NUMERIC(14,2) AS total_rab_publik,
      COALESCE(SUM(v.total_realisasi), 0)::NUMERIC(14,2) AS total_realisasi_publik,
      COALESCE(SUM(v.total_selisih), 0)::NUMERIC(14,2) AS total_selisih_publik
    FROM v_ringkasan_anggaran_kegiatan v
    WHERE v.status_publikasi = 'disetujui';
  `,

  GET_APPROVED_KEGIATAN_LIST: `
    SELECT
      k.id,
      k.nama_kegiatan,
      k.deskripsi,
      k.tujuan,
      k.tanggal_mulai,
      k.tanggal_selesai,
      k.lokasi,
      k.status_pelaksanaan,
      k.status_publikasi,
      k.approved_at,
      d.kode_departemen,
      d.nama_departemen,
      pk.nama_proker,
      COALESCE(v.total_rab, 0) AS total_rab,
      COALESCE(v.total_realisasi, 0) AS total_realisasi,
      COALESCE(v.total_selisih, 0) AS total_selisih,
      COALESCE(v.persentase_serapan, 0) AS persentase_serapan
    FROM kegiatan k
    JOIN departments d ON d.id = k.department_id
    JOIN program_kerja pk ON pk.id = k.program_kerja_id
    LEFT JOIN v_ringkasan_anggaran_kegiatan v ON v.kegiatan_id = k.id
    WHERE k.status_publikasi = 'disetujui'
      AND ($1::VARCHAR IS NULL OR d.kode_departemen = $1)
      AND ($2::VARCHAR IS NULL OR k.status_pelaksanaan = $2)
      AND ($3::VARCHAR IS NULL OR k.nama_kegiatan ILIKE '%' || $3 || '%' OR k.deskripsi ILIKE '%' || $3 || '%')
    ORDER BY k.tanggal_mulai DESC
    LIMIT $4 OFFSET $5;
  `,

  COUNT_APPROVED_KEGIATAN: `
    SELECT COUNT(*)::int AS total
    FROM kegiatan k
    JOIN departments d ON d.id = k.department_id
    WHERE k.status_publikasi = 'disetujui'
      AND ($1::VARCHAR IS NULL OR d.kode_departemen = $1)
      AND ($2::VARCHAR IS NULL OR k.status_pelaksanaan = $2)
      AND ($3::VARCHAR IS NULL OR k.nama_kegiatan ILIKE '%' || $3 || '%' OR k.deskripsi ILIKE '%' || $3 || '%');
  `,

  GET_APPROVED_KEGIATAN_BY_ID: `
    SELECT
      k.*,
      d.kode_departemen,
      d.nama_departemen,
      pk.nama_proker,
      u_creator.nama_lengkap AS pembuat_nama,
      u_approver.nama_lengkap AS penyetuju_nama
    FROM kegiatan k
    JOIN departments d ON d.id = k.department_id
    JOIN program_kerja pk ON pk.id = k.program_kerja_id
    JOIN users u_creator ON u_creator.id = k.created_by
    LEFT JOIN users u_approver ON u_approver.id = k.approved_by
    WHERE k.id = $1 AND k.status_publikasi = 'disetujui';
  `,

  GET_DEPARTMENTS: `
    SELECT id, kode_departemen, nama_departemen, deskripsi
    FROM departments
    ORDER BY id ASC;
  `
};
