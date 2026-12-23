import { Router } from 'express';
import { addAnggaranItem, updateAnggaranItem } from '../controllers/anggaranController.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';
import { uploadDocument } from '../middleware/uploadMiddleware.js';

const router = Router();

router.post(
  '/kegiatan/:kegiatanId',
  authenticateToken,
  authorizeRoles('kepala_departemen', 'bph'),
  uploadDocument.single('dokumen_pendukung'),
  addAnggaranItem
);

router.put(
  '/:itemId',
  authenticateToken,
  authorizeRoles('kepala_departemen', 'bph'),
  uploadDocument.single('dokumen_pendukung'),
  updateAnggaranItem
);

export default router;
