import express from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/:id', getProductById);

// Artisan only CRUD routes
router.post('/', protect, authorize('artisan'), createProduct);
router.put('/:id', protect, authorize('artisan'), updateProduct);
router.delete('/:id', protect, authorize('artisan'), deleteProduct);

export default router;
