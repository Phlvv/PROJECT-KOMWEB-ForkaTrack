export const APPROVAL_HISTORY_QUERIES = {
  LIST_PENDING_REVIEWS: `
    SELECT
      k.id,
      k.nama_kegiatan,
      k.tanggal_mulai,
      k.tanggal_selesai,
      k.lokasi,
      k.status_pelaksanaan,
      k.status_publikasi,
      k.catatan_revisi,
      k.updated_at,
      d.kode_departemen,
      d.nama_departemen,
      u.nama_lengkap AS pengaju_nama,
      COALESCE(v.total_rab, 0) AS total_rab,
      COALESCE(v.total_realisasi, 0) AS total_realisasi
    FROM kegiatan k
    JOIN departments d ON d.id = k.department_id
    JOIN users u ON u.id = k.created_by
    LEFT JOIN v_ringkasan_anggaran_kegiatan v ON v.kegiatan_id = k.id
    WHERE k.status_publikasi IN ('menunggu_persetujuan', 'revisi')
    ORDER BY k.updated_at DESC;
  `,

  SUBMIT_FOR_APPROVAL: `
    UPDATE kegiatan
    SET status_publikasi = 'menunggu_persetujuan', catatan_revisi = NULL
    WHERE id = $1
    RETURNING *;
  `,

  REVIEW_DECISION: `
    UPDATE kegiatan
    SET
      status_publikasi = $2::varchar,
      catatan_revisi = CASE WHEN $2::varchar = 'revisi' THEN $3 ELSE NULL END,
      approved_by = CASE WHEN $2::varchar = 'disetujui' THEN $4::integer ELSE NULL END,
      approved_at = CASE WHEN $2::varchar = 'disetujui' THEN NOW() ELSE NULL END
    WHERE id = $1
    RETURNING *;
  `,

  INSERT_AUDIT_LOG: `
    INSERT INTO riwayat_perubahan (
      kegiatan_id, user_id, aksi, ringkasan_perubahan, data_sebelum, data_sesudah
    )
    VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb)
    RETURNING *;
  `,

  LIST_AUDIT_BY_KEGIATAN: `
    SELECT
      rp.id,
      rp.kegiatan_id,
      rp.aksi,
      rp.ringkasan_perubahan,
      rp.data_sebelum,
      rp.data_sesudah,
      rp.created_at,
      u.nama_lengkap AS pelaku_nama,
      u.role AS pelaku_role
    FROM riwayat_perubahan rp
    JOIN users u ON u.id = rp.user_id
    WHERE rp.kegiatan_id = $1
    ORDER BY rp.created_at DESC;
  `
};
