import { Router } from 'express';
import { addDokumentasi } from '../controllers/dokumentasiController.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';
import { uploadDocument } from '../middleware/uploadMiddleware.js';

const router = Router();

router.post(
  '/kegiatan/:kegiatanId',
  authenticateToken,
  authorizeRoles('kepala_departemen', 'bph'),
  uploadDocument.single('berkas'),
  addDokumentasi
);

export default router;
