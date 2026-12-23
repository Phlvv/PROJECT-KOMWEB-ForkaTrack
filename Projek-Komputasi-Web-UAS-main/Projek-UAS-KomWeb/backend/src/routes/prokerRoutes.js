import { Router } from 'express';
import { listProker, createProker } from '../controllers/prokerController.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', authenticateToken, listProker);
router.post('/', authenticateToken, authorizeRoles('kepala_departemen', 'bph'), createProker);

export default router;
