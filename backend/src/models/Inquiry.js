import mongoose from 'mongoose';

const replySchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const inquirySchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    artisan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: false, // Can be a general artisan request or a specific product request
    },
    subject: {
      type: String,
      required: [true, 'Please provide a subject for your custom request'],
      trim: true,
    },
    message: {
      type: String,
      required: [true, 'Please provide details about your request'],
    },
    status: {
      type: String,
      enum: ['Pending', 'Replied', 'Approved', 'Declined', 'Completed'],
      default: 'Pending',
    },
    replies: [replySchema],
  },
  {
    timestamps: true,
  }
);

const Inquiry = mongoose.model('Inquiry', inquirySchema);
export default Inquiry;
