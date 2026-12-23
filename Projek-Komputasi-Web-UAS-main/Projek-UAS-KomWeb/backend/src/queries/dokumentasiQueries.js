export const DOKUMENTASI_QUERIES = {
  LIST_BY_KEGIATAN: `
    SELECT
      dk.id,
      dk.kegiatan_id,
      dk.jenis_dokumen,
      dk.judul_dokumen,
      dk.file_url,
      dk.keterangan,
      dk.created_at,
      u.nama_lengkap AS diunggah_oleh
    FROM dokumentasi_kegiatan dk
    JOIN users u ON u.id = dk.uploaded_by
    WHERE dk.kegiatan_id = $1
    ORDER BY dk.created_at DESC;
  `,

  CREATE_DOKUMENTASI: `
    INSERT INTO dokumentasi_kegiatan (
      kegiatan_id, jenis_dokumen, judul_dokumen, file_url, keterangan, uploaded_by
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *;
  `,

  GET_BY_ID: `
    SELECT dk.*, k.department_id
    FROM dokumentasi_kegiatan dk
    JOIN kegiatan k ON k.id = dk.kegiatan_id
    WHERE dk.id = $1;
  `,

  DELETE_DOKUMENTASI: `
    DELETE FROM dokumentasi_kegiatan
    WHERE id = $1
    RETURNING *;
  `
};
