import { Router } from 'express';
import multer from 'multer';
import { getSales, createSale, updateSale, deleteSale, importCsv } from '../controllers/sales.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();
const upload = multer({ dest: 'uploads/' });

router.use(authenticate);

router.get('/', getSales);
router.post('/', requireRole('admin', 'analyst'), createSale);
router.put('/:id', requireRole('admin', 'analyst'), updateSale);
router.delete('/:id', requireRole('admin'), deleteSale);
router.post('/import', requireRole('admin', 'analyst'), upload.single('file'), importCsv);

export default router;
