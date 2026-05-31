import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a product title'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please provide a product description'],
    },
    price: {
      type: Number,
      required: [true, 'Please provide a product price'],
      min: [0, 'Price must be a positive number'],
    },
    category: {
      type: String,
      required: [true, 'Please select a category'],
      enum: [
        'Pottery & Ceramics',
        'Handwoven Textiles',
        'Woodwork & Carving',
        'Fine Jewelry',
        'Leathercraft',
        'Art & Decor'
      ],
    },
    images: {
      type: [String],
      required: [true, 'Please provide at least one product image'],
    },
    stock: {
      type: Number,
      required: [true, 'Please specify stock quantity'],
      min: [0, 'Stock cannot be negative'],
      default: 1,
    },
    materials: {
      type: [String],
      default: [],
    },
    dimensions: {
      type: String,
      default: '',
    },
    customizable: {
      type: Boolean,
      default: false,
    },
    artisan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    numReviews: {
      type: Number,
      default: 0,
    }
  },
  {
    timestamps: true,
  }
);

// Index for search queries
productSchema.index({ title: 'text', description: 'text' });

const Product = mongoose.model('Product', productSchema);
export default Product;
