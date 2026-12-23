export const ANGGARAN_QUERIES = {
  LIST_BY_KEGIATAN: `
    SELECT
      a.id,
      a.kegiatan_id,
      a.kategori_anggaran,
      a.nama_item,
      a.jumlah_rab,
      a.jumlah_realisasi,
      a.selisih_anggaran,
      a.keterangan,
      a.dokumen_pendukung_url,
      a.created_at,
      a.updated_at,
      u.nama_lengkap AS diinput_oleh
    FROM anggaran_item a
    JOIN users u ON u.id = a.created_by
    WHERE a.kegiatan_id = $1
    ORDER BY a.id ASC;
  `,

  GET_SUMMARY_BY_KEGIATAN: `
    SELECT
      total_rab,
      total_realisasi,
      total_selisih,
      persentase_serapan
    FROM v_ringkasan_anggaran_kegiatan
    WHERE kegiatan_id = $1;
  `,

  GET_ITEM_BY_ID: `
    SELECT a.*, k.department_id
    FROM anggaran_item a
    JOIN kegiatan k ON k.id = a.kegiatan_id
    WHERE a.id = $1;
  `,

  CREATE_ITEM: `
    INSERT INTO anggaran_item (
      kegiatan_id, kategori_anggaran, nama_item, jumlah_rab,
      jumlah_realisasi, keterangan, dokumen_pendukung_url, created_by
    )
    VALUES ($1, $2, $3, $4, COALESCE($5, 0), $6, $7, $8)
    RETURNING *;
  `,

  UPDATE_ITEM: `
    UPDATE anggaran_item
    SET
      kategori_anggaran = $2,
      nama_item = $3,
      jumlah_rab = $4,
      jumlah_realisasi = $5,
      keterangan = $6,
      dokumen_pendukung_url = COALESCE($7, dokumen_pendukung_url)
    WHERE id = $1
    RETURNING *;
  `,

  DELETE_ITEM: `
    DELETE FROM anggaran_item
    WHERE id = $1
    RETURNING *;
  `
};
