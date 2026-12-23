import { Router } from 'express';
import {
  listPendingApprovals,
  submitKegiatanForApproval,
  reviewKegiatan,
  getRiwayatPerubahan
} from '../controllers/approvalController.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.get(
  '/pending',
  authenticateToken,
  authorizeRoles('bph', 'koordinator_mahasiswa'),
  listPendingApprovals
);

router.post(
  '/submit/:kegiatanId',
  authenticateToken,
  authorizeRoles('kepala_departemen', 'bph'),
  submitKegiatanForApproval
);

router.post(
  '/review/:kegiatanId',
  authenticateToken,
  authorizeRoles('bph', 'koordinator_mahasiswa'),
  reviewKegiatan
);

router.get(
  '/riwayat/:kegiatanId',
  authenticateToken,
  authorizeRoles('kepala_departemen', 'bph', 'koordinator_mahasiswa'),
  getRiwayatPerubahan
);

export default router;
