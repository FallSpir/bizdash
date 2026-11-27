import { Router } from 'express';
import { getKpi, getTrend, getByCategory, getByRegion } from '../controllers/analytics.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/kpi', getKpi);
router.get('/trend', getTrend);
router.get('/by-category', getByCategory);
router.get('/by-region', getByRegion);

export default router;
