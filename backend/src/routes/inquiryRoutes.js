import express from 'express';
import {
  createInquiry,
  getMyInquiries,
  getInquiryById,
  replyToInquiry,
  updateInquiryStatus,
} from '../controllers/inquiryController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createInquiry);
router.get('/', protect, getMyInquiries);
router.get('/:id', protect, getInquiryById);
router.post('/:id/reply', protect, replyToInquiry);
router.put('/:id/status', protect, authorize('artisan'), updateInquiryStatus);

export default router;
