import Inquiry from '../models/Inquiry.js';
import User from '../models/User.js';

// @desc    Create a custom request/inquiry
// @route   POST /api/inquiries
// @access  Private
export const createInquiry = async (req, res, next) => {
  const { artisanId, productId, subject, message } = req.body;

  try {
    // Verify artisan exists
    const artisan = await User.findById(artisanId);
    if (!artisan || artisan.role !== 'artisan') {
      return res.status(404).json({ success: false, message: 'Recipient artisan not found' });
    }

    const inquiry = await Inquiry.create({
      customer: req.user._id,
      artisan: artisanId,
      product: productId || undefined,
      subject,
      message,
      status: 'Pending',
    });

    res.status(211).json({
      success: true,
      data: inquiry,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all inquiries for logged-in user (Customer or Artisan)
// @route   GET /api/inquiries
// @access  Private
export const getMyInquiries = async (req, res, next) => {
  try {
    let inquiries;

    if (req.user.role === 'customer') {
      // Customers: Get inquiries they sent
      inquiries = await Inquiry.find({ customer: req.user._id })
        .populate('artisan', 'name avatar specialty location')
        .populate('product', 'title price images')
        .sort({ updatedAt: -1 });
    } else {
      // Artisans: Get inquiries sent to them
      inquiries = await Inquiry.find({ artisan: req.user._id })
        .populate('customer', 'name email avatar')
        .populate('product', 'title price images')
        .sort({ updatedAt: -1 });
    }

    res.json({
      success: true,
      count: inquiries.length,
      data: inquiries,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single inquiry by ID
// @route   GET /api/inquiries/:id
// @access  Private
export const getInquiryById = async (req, res, next) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id)
      .populate('customer', 'name email avatar')
      .populate('artisan', 'name avatar specialty location')
      .populate('product', 'title price images')
      .populate('replies.sender', 'name avatar role');

    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    // Verify authorized user (must be customer or artisan involved)
    const isCustomer = inquiry.customer._id.toString() === req.user._id.toString();
    const isArtisan = inquiry.artisan._id.toString() === req.user._id.toString();

    if (!isCustomer && !isArtisan) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this inquiry thread',
      });
    }

    res.json({
      success: true,
      data: inquiry,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reply to an inquiry thread
// @route   POST /api/inquiries/:id/reply
// @access  Private
export const replyToInquiry = async (req, res, next) => {
  const { message } = req.body;

  try {
    const inquiry = await Inquiry.findById(req.params.id);

    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    // Verify authorized user
    const isCustomer = inquiry.customer.toString() === req.user._id.toString();
    const isArtisan = inquiry.artisan.toString() === req.user._id.toString();

    if (!isCustomer && !isArtisan) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to reply to this thread',
      });
    }

    if (!message) {
      return res.status(400).json({ success: false, message: 'Message content is required' });
    }

    // Push reply
    inquiry.replies.push({
      sender: req.user._id,
      message,
    });

    // Update inquiry status
    inquiry.status = req.user.role === 'artisan' ? 'Replied' : 'Pending';

    await inquiry.save();

    // Return populated updated inquiry
    const updatedInquiry = await Inquiry.findById(req.params.id)
      .populate('customer', 'name email avatar')
      .populate('artisan', 'name avatar specialty location')
      .populate('product', 'title price images')
      .populate('replies.sender', 'name avatar role');

    res.json({
      success: true,
      data: updatedInquiry,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update inquiry / custom request status
// @route   PUT /api/inquiries/:id/status
// @access  Private/Artisan
export const updateInquiryStatus = async (req, res, next) => {
  const { status } = req.body; // 'Approved', 'Declined', 'Completed'

  try {
    const inquiry = await Inquiry.findById(req.params.id);

    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    // Verify only the recipient artisan can update the status
    if (inquiry.artisan.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized: Only the assigned artisan can update request statuses',
      });
    }

    if (!['Approved', 'Declined', 'Completed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    inquiry.status = status;
    await inquiry.save();

    res.json({
      success: true,
      data: inquiry,
    });
  } catch (error) {
    next(error);
  }
};
