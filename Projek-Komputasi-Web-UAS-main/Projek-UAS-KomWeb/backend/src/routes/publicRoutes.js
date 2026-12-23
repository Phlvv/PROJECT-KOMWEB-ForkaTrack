import { Router } from 'express';
import {
  getPublicDashboard,
  getPublicKegiatanList,
  getPublicKegiatanDetail
} from '../controllers/publicController.js';

const router = Router();

router.get('/dashboard', getPublicDashboard);
router.get('/kegiatan', getPublicKegiatanList);
router.get('/kegiatan/:id', getPublicKegiatanDetail);

export default router;
