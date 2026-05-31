import Product from '../models/Product.js';

// @desc    Get all products (with search and advanced filters)
// @route   GET /api/products
// @access  Public
export const getProducts = async (req, res, next) => {
  try {
    const { q, category, minPrice, maxPrice, customizable, rating, artisan } = req.query;
    
    let query = {};

    // 1. Full-text / Regex search
    if (q) {
      query.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { materials: { $regex: q, $options: 'i' } }
      ];
    }

    // 2. Category Filter
    if (category) {
      query.category = category;
    }

    // 3. Price Filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // 4. Customizable Filter
    if (customizable) {
      query.customizable = customizable === 'true';
    }

    // 5. Rating Filter
    if (rating) {
      query.rating = { $gte: Number(rating) };
    }

    // 6. Specific Artisan Filter
    if (artisan) {
      query.artisan = artisan;
    }

    // Run query and populate artisan name & specialty
    const products = await Product.find(query)
      .populate('artisan', 'name avatar specialty location')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('artisan', 'name avatar specialty location bio coverImage');

    if (product) {
      res.json({
        success: true,
        data: product,
      });
    } else {
      res.status(404).json({ success: false, message: 'Product not found' });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create a product listing
// @route   POST /api/products
// @access  Private/Artisan
export const createProduct = async (req, res, next) => {
  const { title, description, price, category, images, stock, materials, dimensions, customizable } = req.body;

  try {
    const product = await Product.create({
      title,
      description,
      price,
      category,
      images,
      stock: stock || 1,
      materials: materials || [],
      dimensions: dimensions || '',
      customizable: customizable || false,
      artisan: req.user._id, // Set the current logged in artisan
    });

    res.status(211).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a product listing
// @route   PUT /api/products/:id
// @access  Private/Artisan
export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Check if the product belongs to the logged-in artisan
    if (product.artisan.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized: You can only edit your own listings',
      });
    }

    // Update fields
    product.title = req.body.title || product.title;
    product.description = req.body.description || product.description;
    product.price = req.body.price !== undefined ? req.body.price : product.price;
    product.category = req.body.category || product.category;
    product.images = req.body.images || product.images;
    product.stock = req.body.stock !== undefined ? req.body.stock : product.stock;
    product.materials = req.body.materials || product.materials;
    product.dimensions = req.body.dimensions || product.dimensions;
    product.customizable = req.body.customizable !== undefined ? req.body.customizable : product.customizable;

    const updatedProduct = await product.save();

    res.json({
      success: true,
      data: updatedProduct,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a product listing
// @route   DELETE /api/products/:id
// @access  Private/Artisan
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Check if the product belongs to the logged-in artisan
    if (product.artisan.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized: You can only delete your own listings',
      });
    }

    await product.deleteOne();

    res.json({
      success: true,
      message: 'Product removed successfully',
    });
  } catch (error) {
    next(error);
  }
};
