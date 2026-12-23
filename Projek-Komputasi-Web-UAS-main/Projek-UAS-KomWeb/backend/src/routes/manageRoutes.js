import { Router } from 'express';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';
import {
  updateProker, deleteProker, deleteAnggaranItem,
  listDokumentasi, deleteDokumentasi, listUsers, createUser, setUserActive,
} from '../controllers/manageController.js';

const router = Router();
const kelola = [authenticateToken, authorizeRoles('kepala_departemen', 'bph')];
const admin = [authenticateToken, authorizeRoles('bph', 'koordinator_mahasiswa')];

router.put('/proker/:id', ...kelola, updateProker);
router.delete('/proker/:id', ...kelola, deleteProker);
router.delete('/anggaran/:itemId', ...kelola, deleteAnggaranItem);
router.get('/dokumentasi/kegiatan/:kegiatanId', authenticateToken, listDokumentasi);
router.delete('/dokumentasi/:id', ...kelola, deleteDokumentasi);
router.get('/users', ...admin, listUsers);
router.post('/users', ...admin, createUser);
router.patch('/users/:id/aktif', ...admin, setUserActive);

export default router;
