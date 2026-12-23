export const PROKER_QUERIES = {
  LIST_PROKER: `
    SELECT
      pk.*,
      d.kode_departemen,
      d.nama_departemen,
      u.nama_lengkap AS pembuat_nama
    FROM program_kerja pk
    JOIN departments d ON d.id = pk.department_id
    JOIN users u ON u.id = pk.created_by
    WHERE ($1::INTEGER IS NULL OR pk.department_id = $1)
    ORDER BY pk.created_at DESC;
  `,

  CREATE_PROKER: `
    INSERT INTO program_kerja (
      department_id, created_by, nama_proker, deskripsi, tujuan, periode_tahun, status_publikasi
    )
    VALUES ($1, $2, $3, $4, $5, COALESCE($6, '2026/2027'), 'disetujui')
    RETURNING *;
  `
};

export const KEGIATAN_QUERIES = {
  LIST_INTERNAL_KEGIATAN: `
    SELECT
      k.*,
      d.kode_departemen,
      d.nama_departemen,
      pk.nama_proker,
      u.nama_lengkap AS pembuat_nama,
      COALESCE(v.total_rab, 0) AS total_rab,
      COALESCE(v.total_realisasi, 0) AS total_realisasi,
      COALESCE(v.total_selisih, 0) AS total_selisih
    FROM kegiatan k
    JOIN departments d ON d.id = k.department_id
    JOIN program_kerja pk ON pk.id = k.program_kerja_id
    JOIN users u ON u.id = k.created_by
    LEFT JOIN v_ringkasan_anggaran_kegiatan v ON v.kegiatan_id = k.id
    WHERE ($1::INTEGER IS NULL OR k.department_id = $1)
      AND ($2::VARCHAR IS NULL OR k.status_publikasi = $2)
    ORDER BY k.updated_at DESC
    LIMIT $3 OFFSET $4;
  `,

  GET_KEGIATAN_BY_ID: `
    SELECT
      k.*,
      d.kode_departemen,
      d.nama_departemen,
      pk.nama_proker
    FROM kegiatan k
    JOIN departments d ON d.id = k.department_id
    JOIN program_kerja pk ON pk.id = k.program_kerja_id
    WHERE k.id = $1;
  `,

  CREATE_KEGIATAN: `
    INSERT INTO kegiatan (
      program_kerja_id, department_id, created_by, nama_kegiatan,
      deskripsi, tujuan, tanggal_mulai, tanggal_selesai, lokasi, status_pelaksanaan
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, COALESCE($10, 'direncanakan'))
    RETURNING *;
  `,

  UPDATE_KEGIATAN: `
    UPDATE kegiatan
    SET
      nama_kegiatan = $2,
      deskripsi = $3,
      tujuan = $4,
      tanggal_mulai = $5,
      tanggal_selesai = $6,
      lokasi = $7,
      status_pelaksanaan = $8,
      status_publikasi = CASE
        WHEN status_publikasi = 'revisi' THEN 'draft'
        ELSE status_publikasi
      END
    WHERE id = $1
    RETURNING *;
  `,

  DELETE_KEGIATAN: `
    DELETE FROM kegiatan
    WHERE id = $1
    RETURNING id, nama_kegiatan;
  `
};
