-- ============================================================================
-- ForkaTrack - Skema Basis Data PostgreSQL
-- Sistem Informasi Transparansi Program Kerja, Kegiatan, dan Anggaran HIMAFORKA
-- Universitas Pembangunan Jaya (INF207 - Komputasi Berbasis Web 2026)
-- ============================================================================

BEGIN;

-- 1. Tabel Departemen HIMAFORKA
CREATE TABLE IF NOT EXISTS departments (
    id SERIAL PRIMARY KEY,
    kode_departemen VARCHAR(20) UNIQUE NOT NULL,
    nama_departemen VARCHAR(100) NOT NULL,
    deskripsi TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabel Pengguna & Role-Based Access Control (F-02)
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
    nim VARCHAR(20) UNIQUE NOT NULL,
    nama_lengkap VARCHAR(120) NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(30) NOT NULL CHECK (
        role IN ('kepala_departemen', 'bph', 'koordinator_mahasiswa')
    ),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tabel Program Kerja (F-03)
CREATE TABLE IF NOT EXISTS program_kerja (
    id SERIAL PRIMARY KEY,
    department_id INTEGER NOT NULL REFERENCES departments(id) ON DELETE RESTRICT,
    created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    nama_proker VARCHAR(150) NOT NULL,
    deskripsi TEXT NOT NULL,
    tujuan TEXT NOT NULL,
    periode_tahun VARCHAR(9) NOT NULL DEFAULT '2026/2027',
    status_publikasi VARCHAR(30) NOT NULL DEFAULT 'draft' CHECK (
        status_publikasi IN ('draft', 'menunggu_persetujuan', 'revisi', 'disetujui')
    ),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Tabel Kegiatan Pelaksanaan Program Kerja (F-01, F-03, F-06)
CREATE TABLE IF NOT EXISTS kegiatan (
    id SERIAL PRIMARY KEY,
    program_kerja_id INTEGER NOT NULL REFERENCES program_kerja(id) ON DELETE CASCADE,
    department_id INTEGER NOT NULL REFERENCES departments(id) ON DELETE RESTRICT,
    created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    nama_kegiatan VARCHAR(180) NOT NULL,
    deskripsi TEXT NOT NULL,
    tujuan TEXT NOT NULL,
    tanggal_mulai DATE NOT NULL,
    tanggal_selesai DATE NOT NULL,
    lokasi VARCHAR(180) NOT NULL,
    status_pelaksanaan VARCHAR(30) NOT NULL DEFAULT 'direncanakan' CHECK (
        status_pelaksanaan IN ('direncanakan', 'berjalan', 'selesai', 'ditunda')
    ),
    status_publikasi VARCHAR(30) NOT NULL DEFAULT 'draft' CHECK (
        status_publikasi IN ('draft', 'menunggu_persetujuan', 'revisi', 'disetujui')
    ),
    catatan_revisi TEXT,
    approved_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    approved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_tanggal_kegiatan CHECK (tanggal_selesai >= tanggal_mulai)
);

-- 5. Tabel Rencana Anggaran Biaya (RAB) & Realisasi Pengeluaran (F-04)
CREATE TABLE IF NOT EXISTS anggaran_item (
    id SERIAL PRIMARY KEY,
    kegiatan_id INTEGER NOT NULL REFERENCES kegiatan(id) ON DELETE CASCADE,
    kategori_anggaran VARCHAR(60) NOT NULL,
    nama_item VARCHAR(150) NOT NULL,
    jumlah_rab NUMERIC(14, 2) NOT NULL CHECK (jumlah_rab >= 0),
    jumlah_realisasi NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (jumlah_realisasi >= 0),
    selisih_anggaran NUMERIC(14, 2) GENERATED ALWAYS AS (jumlah_rab - jumlah_realisasi) STORED,
    keterangan TEXT,
    dokumen_pendukung_url TEXT,
    created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Tabel Dokumentasi & Laporan Kegiatan (F-05)
CREATE TABLE IF NOT EXISTS dokumentasi_kegiatan (
    id SERIAL PRIMARY KEY,
    kegiatan_id INTEGER NOT NULL REFERENCES kegiatan(id) ON DELETE CASCADE,
    jenis_dokumen VARCHAR(40) NOT NULL CHECK (
        jenis_dokumen IN ('foto_kegiatan', 'laporan_pelaksanaan', 'lpj_keuangan', 'dokumen_pendukung')
    ),
    judul_dokumen VARCHAR(180) NOT NULL,
    file_url TEXT NOT NULL,
    keterangan TEXT,
    uploaded_by INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Tabel Riwayat Perubahan & Audit Persetujuan Publikasi (F-06, US-04)
CREATE TABLE IF NOT EXISTS riwayat_perubahan (
    id SERIAL PRIMARY KEY,
    kegiatan_id INTEGER NOT NULL REFERENCES kegiatan(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    aksi VARCHAR(50) NOT NULL,
    ringkasan_perubahan TEXT NOT NULL,
    data_sebelum JSONB,
    data_sesudah JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- INDEXING UNTUK PERFORMA QUERY (Nonfunctional Requirement: Performance < 2s)
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_department_id ON users(department_id);
CREATE INDEX IF NOT EXISTS idx_proker_department_id ON program_kerja(department_id);
CREATE INDEX IF NOT EXISTS idx_kegiatan_status_publikasi ON kegiatan(status_publikasi);
CREATE INDEX IF NOT EXISTS idx_kegiatan_department_id ON kegiatan(department_id);
CREATE INDEX IF NOT EXISTS idx_kegiatan_tanggal_mulai ON kegiatan(tanggal_mulai DESC);
CREATE INDEX IF NOT EXISTS idx_anggaran_kegiatan_id ON anggaran_item(kegiatan_id);
CREATE INDEX IF NOT EXISTS idx_dokumentasi_kegiatan_id ON dokumentasi_kegiatan(kegiatan_id);
CREATE INDEX IF NOT EXISTS idx_riwayat_kegiatan_id ON riwayat_perubahan(kegiatan_id, created_at DESC);

-- ============================================================================
-- VIEW AGREGASI TRANSPARANSI ANGGARAN PER KEGIATAN
-- ============================================================================
CREATE OR REPLACE VIEW v_ringkasan_anggaran_kegiatan AS
SELECT
    k.id AS kegiatan_id,
    k.nama_kegiatan,
    k.status_publikasi,
    k.status_pelaksanaan,
    d.kode_departemen,
    d.nama_departemen,
    COALESCE(SUM(a.jumlah_rab), 0)::NUMERIC(14, 2) AS total_rab,
    COALESCE(SUM(a.jumlah_realisasi), 0)::NUMERIC(14, 2) AS total_realisasi,
    COALESCE(SUM(a.selisih_anggaran), 0)::NUMERIC(14, 2) AS total_selisih,
    CASE
        WHEN COALESCE(SUM(a.jumlah_rab), 0) = 0 THEN 0
        ELSE ROUND((COALESCE(SUM(a.jumlah_realisasi), 0) / SUM(a.jumlah_rab)) * 100, 2)
    END AS persentase_serapan
FROM kegiatan k
JOIN departments d ON d.id = k.department_id
LEFT JOIN anggaran_item a ON a.kegiatan_id = k.id
GROUP BY k.id, k.nama_kegiatan, k.status_publikasi, k.status_pelaksanaan, d.kode_departemen, d.nama_departemen;

-- ============================================================================
-- TRIGGER OTOMATIS PEMBARUAN TIMESTAMP updated_at
-- ============================================================================
CREATE OR REPLACE FUNCTION fn_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

DROP TRIGGER IF EXISTS trg_proker_updated_at ON program_kerja;
CREATE TRIGGER trg_proker_updated_at
    BEFORE UPDATE ON program_kerja
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

DROP TRIGGER IF EXISTS trg_kegiatan_updated_at ON kegiatan;
CREATE TRIGGER trg_kegiatan_updated_at
    BEFORE UPDATE ON kegiatan
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

DROP TRIGGER IF EXISTS trg_anggaran_updated_at ON anggaran_item;
CREATE TRIGGER trg_anggaran_updated_at
    BEFORE UPDATE ON anggaran_item
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

COMMIT;
