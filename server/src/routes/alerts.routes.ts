import { Router } from 'express';
import { getAlerts, createAlert, updateAlert, deleteAlert, getAlertEvents } from '../controllers/alerts.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', getAlerts);
router.get('/events', getAlertEvents);
router.post('/', requireRole('admin', 'analyst'), createAlert);
router.put('/:id', requireRole('admin', 'analyst'), updateAlert);
router.delete('/:id', requireRole('admin'), deleteAlert);

export default router;
