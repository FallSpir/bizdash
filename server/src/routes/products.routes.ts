import { Router } from 'express';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../controllers/products.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

router.get('/', authenticate, getProducts);
router.post('/', authenticate, requireRole('admin', 'analyst'), createProduct);
router.put('/:id', authenticate, requireRole('admin', 'analyst'), updateProduct);
router.delete('/:id', authenticate, requireRole('admin'), deleteProduct);

export default router;
