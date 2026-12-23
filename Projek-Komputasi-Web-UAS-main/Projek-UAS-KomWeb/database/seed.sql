-- ============================================================================
-- ForkaTrack - Data Awal (Seed Data) HIMAFORKA Universitas Pembangunan Jaya
-- ============================================================================

BEGIN;

-- 1. Seed 5 Departemen Resmi HIMAFORKA
INSERT INTO departments (kode_departemen, nama_departemen, deskripsi) VALUES
('BPH', 'Badan Pengurus Harian', 'Pimpinan inti himpunan yang mengoordinasikan tata kelola organisasi, kesekretariatan, dan kebendaharaan.'),
('VENTURA', 'Departemen Ventura', 'Departemen kewirausahaan himpunan yang mengelola unit usaha makanan (Forkabite), apparel (Forkavibe), dan merchandise (Forcollect).'),
('PSDM', 'Departemen Pengembangan Sumber Daya Mahasiswa', 'Departemen kaderisasi, keakraban mahasiswa baru, dan peningkatan soft-skill civitas akademika Informatika.'),
('KOMINFO', 'Departemen Komunikasi dan Informasi', 'Departemen publikasi media, branding, dan dokumentasi kegiatan HIMAFORKA.'),
('DEPRESI', 'Departemen Prestasi', 'Departemen pengembangan prestasi akademik dan non-akademik, kompetisi, serta pembinaan keilmuan mahasiswa Informatika.')
ON CONFLICT (kode_departemen) DO NOTHING;

-- 2. Seed Pengguna Demo
-- Catatan: Password plaintext semua akun demo di bawah ini adalah: ForkaTrack2026!
INSERT INTO users (department_id, nim, nama_lengkap, email, password_hash, role) VALUES
(
    (SELECT id FROM departments WHERE kode_departemen = 'BPH'),
    '2025071025',
    'Muhammad Raihan Handoko',
    'raihan.bph@himaforka.upj.ac.id',
    '$2b$12$3IA7B2Vnb5tFS6H6WQHoruG6V30Egt3v7uev.VnfdhdogXnwWWy.6',
    'bph'
),
(
    (SELECT id FROM departments WHERE kode_departemen = 'VENTURA'),
    '2025071011',
    'Luthfi Asefi',
    'luthfi.ventura@himaforka.upj.ac.id',
    '$2b$12$3IA7B2Vnb5tFS6H6WQHoruG6V30Egt3v7uev.VnfdhdogXnwWWy.6',
    'kepala_departemen'
),
(
    (SELECT id FROM departments WHERE kode_departemen = 'DEPRESI'),
    '2025071020',
    'Muhammad Reza Pahlevi',
    'reza.depresi@himaforka.upj.ac.id',
    '$2b$12$3IA7B2Vnb5tFS6H6WQHoruG6V30Egt3v7uev.VnfdhdogXnwWWy.6',
    'kepala_departemen'
),
(
    NULL,
    '1990010101',
    'Koordinator Kemahasiswaan Informatika',
    'korma.if@upj.ac.id',
    '$2b$12$3IA7B2Vnb5tFS6H6WQHoruG6V30Egt3v7uev.VnfdhdogXnwWWy.6',
    'koordinator_mahasiswa'
)
ON CONFLICT (nim) DO NOTHING;

-- 3. Seed Program Kerja
INSERT INTO program_kerja (department_id, created_by, nama_proker, deskripsi, tujuan, periode_tahun, status_publikasi) VALUES
(
    (SELECT id FROM departments WHERE kode_departemen = 'VENTURA'),
    (SELECT id FROM users WHERE nim = '2025071011'),
    'ForkaMerch & Pre-Order PROGATH 2026',
    'Pengadaan dan distribusi merchandise resmi HIMAFORKA (lanyard, ID card, dan pin) serta bundling konsumsi kewirausahaan Forkabite.',
    'Meningkatkan kemandirian pendanaan kas HIMAFORKA sekaligus menyediakan atribut identitas mahasiswa Informatika.',
    '2026/2027',
    'disetujui'
),
(
    (SELECT id FROM departments WHERE kode_departemen = 'DEPRESI'),
    (SELECT id FROM users WHERE nim = '2025071020'),
    'Build Club x HIMAFORKA: Building the Future of Agents',
    'Pelatihan intensif dan hands-on workshop pengembangan AI Agents dan aplikasi web modern bagi mahasiswa Informatika UPJ.',
    'Membekali mahasiswa dengan keterampilan praktis rekayasa perangkat lunak modern dan otomasi berbasis AI.',
    '2026/2027',
    'disetujui'
),
(
    (SELECT id FROM departments WHERE kode_departemen = 'PSDM'),
    (SELECT id FROM users WHERE nim = '2025071025'),
    'Prodi Gathering Informatika (PROGATH 2026)',
    'Kegiatan penyambutan mahasiswa baru dan penguatan solidaritas antarangkatan Program Studi Informatika Universitas Pembangunan Jaya.',
    'Membangun jejaring akademik dan kekeluargaan antar mahasiswa Informatika lintas angkatan.',
    '2026/2027',
    'menunggu_persetujuan'
);

-- 4. Seed Kegiatan
INSERT INTO kegiatan (
    program_kerja_id, department_id, created_by, nama_kegiatan, deskripsi, tujuan,
    tanggal_mulai, tanggal_selesai, lokasi, status_pelaksanaan, status_publikasi,
    approved_by, approved_at
) VALUES
(
    (SELECT id FROM program_kerja WHERE nama_proker = 'ForkaMerch & Pre-Order PROGATH 2026'),
    (SELECT id FROM departments WHERE kode_departemen = 'VENTURA'),
    (SELECT id FROM users WHERE nim = '2025071011'),
    'Distribusi Batch 1 Lanyard, ID Card, dan Pin HIMAFORKA',
    'Produksi vendor percetakan dan penyaluran langsung paket merchandise mahasiswa Informatika di area kampus UPJ.',
    'Memastikan seluruh pemesan memperoleh atribut identitas tepat waktu dengan laporan keuangan transparan.',
    '2026-09-07',
    '2026-09-12',
    'Lobby Gedung B, Universitas Pembangunan Jaya',
    'selesai',
    'disetujui',
    (SELECT id FROM users WHERE nim = '2025071025'),
    NOW() - INTERVAL '30 days'
),
(
    (SELECT id FROM program_kerja WHERE nama_proker = 'Build Club x HIMAFORKA: Building the Future of Agents'),
    (SELECT id FROM departments WHERE kode_departemen = 'DEPRESI'),
    (SELECT id FROM users WHERE nim = '2025071020'),
    'Workshop Praktikum AI Agent & Integrasi Web API',
    'Sesi praktik membangun sistem berbasis agen cerdas yang terhubung dengan REST API dan basis data.',
    'Meningkatkan portofolio teknis mahasiswa Informatika dalam kompetisi maupun tugas akhir.',
    '2026-04-25',
    '2026-04-25',
    'Laboratorium Komputer 3, Universitas Pembangunan Jaya',
    'selesai',
    'disetujui',
    (SELECT id FROM users WHERE nim = '1990010101'),
    NOW() - INTERVAL '60 days'
),
(
    (SELECT id FROM program_kerja WHERE nama_proker = 'Prodi Gathering Informatika (PROGATH 2026)'),
    (SELECT id FROM departments WHERE kode_departemen = 'PSDM'),
    (SELECT id FROM users WHERE nim = '2025071025'),
    'Main Event Prodi Gathering Informatika 2026',
    'Acara puncak pengenalan ekosistem Program Studi Informatika, sesi sharing alumni, dan games kolaboratif.',
    'Mempererat kolaborasi antarangkatan dan memperkenalkan departemen HIMAFORKA.',
    '2026-09-19',
    '2026-09-19',
    'Auditorium Universitas Pembangunan Jaya',
    'direncanakan',
    'menunggu_persetujuan',
    NULL,
    NULL
);

-- 5. Seed RAB & Realisasi Anggaran (F-04)
INSERT INTO anggaran_item (
    kegiatan_id, kategori_anggaran, nama_item, jumlah_rab, jumlah_realisasi, keterangan, dokumen_pendukung_url, created_by
) VALUES
(
    (SELECT id FROM kegiatan WHERE nama_kegiatan = 'Distribusi Batch 1 Lanyard, ID Card, dan Pin HIMAFORKA'),
    'Produksi Merchandise',
    'Cetak 120 pcs Lanyard Fullprint + Holder ID Card',
    1800000.00,
    1680000.00,
    'Diskon vendor percetakan Rp 1.000/pcs untuk pemesanan di atas 100 pcs.',
    '/uploads/nota-lanyard-batch1.pdf',
    (SELECT id FROM users WHERE nim = '2025071011')
),
(
    (SELECT id FROM kegiatan WHERE nama_kegiatan = 'Distribusi Batch 1 Lanyard, ID Card, dan Pin HIMAFORKA'),
    'Produksi Merchandise',
    'Cetak 120 pcs Pin Akrilik HIMAFORKA',
    600000.00,
    600000.00,
    'Sesuai penawaran harga vendor.',
    '/uploads/nota-pin-batch1.pdf',
    (SELECT id FROM users WHERE nim = '2025071011')
),
(
    (SELECT id FROM kegiatan WHERE nama_kegiatan = 'Workshop Praktikum AI Agent & Integrasi Web API'),
    'Konsumsi',
    'Konsumsi Peserta & Pembicara (85 boks)',
    1700000.00,
    1575000.00,
    'Realisasi menyesuaikan jumlah peserta hadir di laboratorium.',
    '/uploads/kuitansi-konsumsi-workshop.pdf',
    (SELECT id FROM users WHERE nim = '2025071020')
),
(
    (SELECT id FROM kegiatan WHERE nama_kegiatan = 'Workshop Praktikum AI Agent & Integrasi Web API'),
    'Perlengkapan',
    'Sertifikat Cetak & Plakat Pembicara',
    450000.00,
    430000.00,
    'Pengadaan plakat akrilik dan cetak sertifikat panitia.',
    '/uploads/nota-plakat-workshop.pdf',
    (SELECT id FROM users WHERE nim = '2025071020')
),
(
    (SELECT id FROM kegiatan WHERE nama_kegiatan = 'Main Event Prodi Gathering Informatika 2026'),
    'Operasional',
    'Dekorasi Panggung, Banner, dan Perlengkapan Acara',
    1250000.00,
    0.00,
    'Masih tahap pengajuan RAB sebelum pelaksanaan.',
    NULL,
    (SELECT id FROM users WHERE nim = '2025071025')
);

-- 6. Seed Dokumentasi & Laporan Kegiatan (F-05)
INSERT INTO dokumentasi_kegiatan (kegiatan_id, jenis_dokumen, judul_dokumen, file_url, keterangan, uploaded_by) VALUES
(
    (SELECT id FROM kegiatan WHERE nama_kegiatan = 'Distribusi Batch 1 Lanyard, ID Card, dan Pin HIMAFORKA'),
    'lpj_keuangan',
    'LPJ Keuangan & Rekapitulasi Distribusi Merchandise Batch 1',
    '/uploads/lpj-merchandise-batch1.pdf',
    'Laporan pertanggungjawaban lengkap beserta bukti transfer dan rekap penerima.',
    (SELECT id FROM users WHERE nim = '2025071011')
),
(
    (SELECT id FROM kegiatan WHERE nama_kegiatan = 'Workshop Praktikum AI Agent & Integrasi Web API'),
    'laporan_pelaksanaan',
    'Laporan Pelaksanaan Workshop AI Agent 2026',
    '/uploads/laporan-workshop-ai-agent.pdf',
    'Dokumentasi materi, daftar hadir peserta, dan evaluasi kegiatan.',
    (SELECT id FROM users WHERE nim = '2025071020')
);

-- 7. Seed Riwayat Perubahan & Persetujuan (F-06, US-04)
INSERT INTO riwayat_perubahan (kegiatan_id, user_id, aksi, ringkasan_perubahan, data_sebelum, data_sesudah) VALUES
(
    (SELECT id FROM kegiatan WHERE nama_kegiatan = 'Distribusi Batch 1 Lanyard, ID Card, dan Pin HIMAFORKA'),
    (SELECT id FROM users WHERE nim = '2025071011'),
    'SUBMIT_PUBLIKASI',
    'Kepala Departemen Ventura mengajukan kegiatan dan rincian realisasi anggaran untuk diverifikasi.',
    '{"status_publikasi": "draft"}'::jsonb,
    '{"status_publikasi": "menunggu_persetujuan"}'::jsonb
),
(
    (SELECT id FROM kegiatan WHERE nama_kegiatan = 'Distribusi Batch 1 Lanyard, ID Card, dan Pin HIMAFORKA'),
    (SELECT id FROM users WHERE nim = '2025071025'),
    'APPROVE_PUBLIKASI',
    'BPH menyetujui publikasi kegiatan dan laporan realisasi anggaran ke halaman publik.',
    '{"status_publikasi": "menunggu_persetujuan"}'::jsonb,
    '{"status_publikasi": "disetujui"}'::jsonb
);

COMMIT;