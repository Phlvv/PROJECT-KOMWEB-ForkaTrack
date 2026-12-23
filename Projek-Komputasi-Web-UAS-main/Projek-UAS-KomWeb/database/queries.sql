-- ============================================================================
-- ForkaTrack - Kumpulan Query SQL PostgreSQL (Parameterized Queries)
-- Seluruh query menggunakan placeholder parameter ($1, $2, dst.) untuk
-- mencegah SQL Injection (Nonfunctional Requirement: Security #3).
-- ============================================================================

-- ============================================================================
-- BAGIAN A: DASHBOARD & INFORMASI PUBLIK (F-01, US-01, NFR Security #2)
-- Hanya menampilkan data dengan status_publikasi = 'disetujui'
-- ============================================================================

-- [Q-PUB-01] Ringkasan Statistik Dashboard Publik
SELECT
    (SELECT COUNT(*) FROM program_kerja WHERE status_publikasi = 'disetujui') AS total_proker_disetujui,
    (SELECT COUNT(*) FROM kegiatan WHERE status_publikasi = 'disetujui') AS total_kegiatan_disetujui,
    (SELECT COUNT(*) FROM kegiatan WHERE status_publikasi = 'disetujui' AND status_pelaksanaan = 'selesai') AS total_kegiatan_selesai,
    COALESCE(SUM(v.total_rab), 0)::NUMERIC(14,2) AS total_rab_publik,
    COALESCE(SUM(v.total_realisasi), 0)::NUMERIC(14,2) AS total_realisasi_publik,
    COALESCE(SUM(v.total_selisih), 0)::NUMERIC(14,2) AS total_selisih_publik
FROM v_ringkasan_anggaran_kegiatan v
WHERE v.status_publikasi = 'disetujui';

-- [Q-PUB-02] Daftar Kegiatan Publik dengan Filter Departemen, Status, Pencarian & Pagination
-- Parameter: $1 = kode_departemen (nullable), $2 = status_pelaksanaan (nullable),
--            $3 = keyword pencarian (nullable), $4 = LIMIT, $5 = OFFSET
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

-- [Q-PUB-03] Detail Kegiatan Publik Berdasarkan ID (Hanya status_publikasi = 'disetujui')
-- Parameter: $1 = kegiatan_id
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

-- ============================================================================
-- BAGIAN B: AUTENTIKASI & ROLE-BASED ACCESS CONTROL (F-02)
-- ============================================================================

-- [Q-AUTH-01] Ambil Data Pengguna Berdasarkan Email atau NIM untuk Proses Login
-- Parameter: $1 = identifier (email atau nim)
SELECT
    u.id,
    u.department_id,
    u.nim,
    u.nama_lengkap,
    u.email,
    u.password_hash,
    u.role,
    u.is_active,
    d.kode_departemen,
    d.nama_departemen
FROM users u
LEFT JOIN departments d ON d.id = u.department_id
WHERE (u.email = $1 OR u.nim = $1) AND u.is_active = TRUE
LIMIT 1;

-- ============================================================================
-- BAGIAN C: PENGELOLAAN PROGRAM KERJA & KEGIATAN (F-03, US-02)
-- ============================================================================

-- [Q-KEG-01] Tambah Kegiatan Baru
-- Parameter: $1=program_kerja_id, $2=department_id, $3=created_by, $4=nama_kegiatan,
--            $5=deskripsi, $6=tujuan, $7=tanggal_mulai, $8=tanggal_selesai,
--            $9=lokasi, $10=status_pelaksanaan
INSERT INTO kegiatan (
    program_kerja_id, department_id, created_by, nama_kegiatan,
    deskripsi, tujuan, tanggal_mulai, tanggal_selesai, lokasi, status_pelaksanaan
)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, COALESCE($10, 'direncanakan'))
RETURNING *;

-- [Q-KEG-02] Perbarui Data Kegiatan (Mengembalikan status publikasi ke draft bila sebelumnya revisi)
-- Parameter: $1=kegiatan_id, $2=nama_kegiatan, $3=deskripsi, $4=tujuan,
--            $5=tanggal_mulai, $6=tanggal_selesai, $7=lokasi, $8=status_pelaksanaan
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

-- [Q-KEG-03] Hapus Kegiatan Berdasarkan ID
-- Parameter: $1 = kegiatan_id
DELETE FROM kegiatan WHERE id = $1 RETURNING id, nama_kegiatan;

-- ============================================================================
-- BAGIAN D: TRANSPARANSI RAB, REALISASI & SELISIH OTOMATIS (F-04)
-- ============================================================================

-- [Q-ANG-01] Ambil Daftar Rincian RAB & Realisasi untuk Satu Kegiatan
-- Parameter: $1 = kegiatan_id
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

-- [Q-ANG-02] Tambah Item RAB / Realisasi Anggaran Baru
-- Parameter: $1=kegiatan_id, $2=kategori_anggaran, $3=nama_item, $4=jumlah_rab,
--            $5=jumlah_realisasi, $6=keterangan, $7=dokumen_pendukung_url, $8=created_by
INSERT INTO anggaran_item (
    kegiatan_id, kategori_anggaran, nama_item, jumlah_rab,
    jumlah_realisasi, keterangan, dokumen_pendukung_url, created_by
)
VALUES ($1, $2, $3, $4, COALESCE($5, 0), $6, $7, $8)
RETURNING *;

-- [Q-ANG-03] Perbarui Item RAB / Realisasi Pengeluaran
-- Parameter: $1=item_id, $2=kategori_anggaran, $3=nama_item, $4=jumlah_rab,
--            $5=jumlah_realisasi, $6=keterangan, $7=dokumen_pendukung_url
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

-- ============================================================================
-- BAGIAN E: DOKUMENTASI & LAPORAN KEGIATAN (F-05)
-- ============================================================================

-- [Q-DOK-01] Ambil Daftar Dokumentasi & Laporan Suatu Kegiatan
-- Parameter: $1 = kegiatan_id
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

-- [Q-DOK-02] Simpan Metadata Dokumentasi / LPJ Kegiatan
-- Parameter: $1=kegiatan_id, $2=jenis_dokumen, $3=judul_dokumen,
--            $4=file_url, $5=keterangan, $6=uploaded_by
INSERT INTO dokumentasi_kegiatan (
    kegiatan_id, jenis_dokumen, judul_dokumen, file_url, keterangan, uploaded_by
)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING *;

-- ============================================================================
-- BAGIAN F: WORKFLOW PERSETUJUAN & RIWAYAT PERUBAHAN DATA (F-06, US-03, US-04)
-- ============================================================================

-- [Q-APP-01] Daftar Antrean Pengajuan Publikasi (Untuk BPH & Koordinator Mahasiswa)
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

-- [Q-APP-02] Ajukan Kegiatan untuk Publikasi (Kepala Departemen)
-- Parameter: $1 = kegiatan_id
UPDATE kegiatan
SET status_publikasi = 'menunggu_persetujuan', catatan_revisi = NULL
WHERE id = $1
RETURNING *;

-- [Q-APP-03] Setujui atau Minta Revisi Publikasi (BPH / Koordinator Mahasiswa)
-- Parameter: $1=kegiatan_id, $2=status_baru ('disetujui' | 'revisi'),
--            $3=catatan_revisi, $4=reviewer_user_id
UPDATE kegiatan
SET
    status_publikasi = $2,
    catatan_revisi = CASE WHEN $2 = 'revisi' THEN $3 ELSE NULL END,
    approved_by = CASE WHEN $2 = 'disetujui' THEN $4 ELSE NULL END,
    approved_at = CASE WHEN $2 = 'disetujui' THEN NOW() ELSE NULL END
WHERE id = $1
RETURNING *;

-- [Q-APP-04] Catat Riwayat Perubahan Data (Audit Log)
-- Parameter: $1=kegiatan_id, $2=user_id, $3=aksi, $4=ringkasan_perubahan,
--            $5=data_sebelum (JSONB), $6=data_sesudah (JSONB)
INSERT INTO riwayat_perubahan (
    kegiatan_id, user_id, aksi, ringkasan_perubahan, data_sebelum, data_sesudah
)
VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb)
RETURNING *;

-- [Q-APP-05] Lihat Riwayat Perubahan per Kegiatan (US-04)
-- Parameter: $1 = kegiatan_id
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
