import express from 'express';
import {
  addOrderItems,
  getOrderById,
  getMyOrders,
  updateOrderStatus,
  getArtisanAnalytics,
} from '../controllers/orderController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, addOrderItems);
router.get('/myorders', protect, getMyOrders);
router.get('/analytics', protect, authorize('artisan'), getArtisanAnalytics);
router.get('/:id', protect, getOrderById);
router.put('/:id/status', protect, authorize('artisan'), updateOrderStatus);

export default router;
