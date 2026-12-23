# ForkaTrack — Sistem Informasi Transparansi Program Kerja & Anggaran HIMAFORKA UPJ

Repositori lengkap proyek UAS **Komputasi Berbasis Web (INF207)** — Kelompok 2 (Raihan, Luthfi, Reza) dengan integrasi **PostgreSQL**, **Backend Express.js**, dan **Frontend Vite**.

## Cara Menjalankan di Lokal (Laptop)

### 1. Buat Database PostgreSQL
Buka terminal `psql` atau **pgAdmin 4**, lalu buat database kosong bernama `forkatrack`:
```sql
CREATE DATABASE forkatrack;
```
*(Jika password PostgreSQL lokalmu bukan `postgres`, ubah di `backend/.env` pada bagian `DATABASE_URL`)*

### 2. Jalankan Backend & Inisialisasi Tabel + Data Awal
```bash
cd backend
npm install
npm run db:init
npm run dev
```
Server API berjalan di `http://localhost:5000`.

### 3. Jalankan Frontend
Buka terminal baru:
```bash
cd frontend
npm install
npm run dev
```
Buka `http://localhost:5173` di browser.

## Akun Demo
- **Kepala Departemen Ventura**: `luthfi.ventura@himaforka.upj.ac.id` (NIM `2025071011`)
- **Kepala Departemen Prestasi**: `reza.depresi@himaforka.upj.ac.id` (NIM `2025071020`)
- **BPH (Ketua HIMAFORKA)**: `raihan.bph@himaforka.upj.ac.id` (NIM `2025071025`)
- **Koordinator Mahasiswa**: `korma.if@upj.ac.id` (NIM `1990010101`)

Password tidak dicantumkan di repositori. Hubungi tim untuk akses demo.

## Aplikasi Online
- Frontend: https://forkatrack.vercel.app
- Backend API: https://forkatrack-api.vercel.app/api