import { Router } from 'express';
import { getReports, createReport, deleteReport } from '../controllers/reports.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', getReports);
router.post('/', requireRole('admin', 'analyst'), createReport);
router.delete('/:id', requireRole('admin', 'analyst'), deleteReport);

export default router;
