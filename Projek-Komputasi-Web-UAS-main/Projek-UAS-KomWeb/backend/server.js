import dotenv from 'dotenv';
import app from './src/app.js';
import { pool } from './src/config/db.js';

dotenv.config();

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await pool.query('SELECT 1');
    console.log('[PostgreSQL] Koneksi basis data forkatrack_db berhasil.');

    app.listen(PORT, () => {
      console.log(`[ForkaTrack API] Server berjalan di http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('[ForkaTrack API] Gagal terhubung ke PostgreSQL:', error.message);
    process.exit(1);
  }
}

startServer();
