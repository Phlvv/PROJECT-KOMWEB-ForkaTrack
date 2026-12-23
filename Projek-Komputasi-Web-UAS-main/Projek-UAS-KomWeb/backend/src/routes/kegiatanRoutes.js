import { Router } from 'express';
import {
  listInternalKegiatan,
  getInternalKegiatanDetail,
  createKegiatan,
  updateKegiatan,
  deleteKegiatan
} from '../controllers/kegiatanController.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', authenticateToken, listInternalKegiatan);
router.get('/:id', authenticateToken, getInternalKegiatanDetail);
router.post('/', authenticateToken, authorizeRoles('kepala_departemen', 'bph'), createKegiatan);
router.put('/:id', authenticateToken, authorizeRoles('kepala_departemen', 'bph'), updateKegiatan);
router.delete('/:id', authenticateToken, authorizeRoles('kepala_departemen', 'bph'), deleteKegiatan);

export default router;
