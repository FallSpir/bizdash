import { Router } from 'express';
import { getLayout, saveLayout } from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/layout', getLayout);
router.put('/layout', saveLayout);

export default router;
