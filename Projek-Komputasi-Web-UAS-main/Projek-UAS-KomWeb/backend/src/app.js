import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';

import publicRoutes from './routes/publicRoutes.js';
import authRoutes from './routes/authRoutes.js';
import prokerRoutes from './routes/prokerRoutes.js';
import kegiatanRoutes from './routes/kegiatanRoutes.js';
import anggaranRoutes from './routes/anggaranRoutes.js';
import dokumentasiRoutes from './routes/dokumentasiRoutes.js';
import manageRoutes from './routes/manageRoutes.js';
import approvalRoutes from './routes/approvalRoutes.js';

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static folder untuk bukti kuitansi, foto, dan LPJ kegiatan
app.use('/uploads', express.static(process.env.VERCEL ? '/tmp' : path.resolve('uploads')));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'ForkaTrack REST API',
    timestamp: new Date().toISOString()
  });
});

// Routes utama ForkaTrack
app.use('/api/public', publicRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/proker', prokerRoutes);
app.use('/api/kegiatan', kegiatanRoutes);
app.use('/api/anggaran', anggaranRoutes);
app.use('/api/dokumentasi', dokumentasiRoutes);
app.use('/api/approval', approvalRoutes);
app.use('/api', manageRoutes);

// 404 Handler
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint API tidak ditemukan.'
  });
});

// Centralized Error Handler
app.use((err, _req, res, _next) => {
  console.error('[API Error]', err);
  const statusCode = err.status || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Terjadi kesalahan internal pada server.'
  });
});

export default app;
