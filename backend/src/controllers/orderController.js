import Order from '../models/Order.js';
import Product from '../models/Product.js';

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
export const addOrderItems = async (req, res, next) => {
  const { orderItems, shippingAddress, paymentMethod, totalAmount } = req.body;

  try {
    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ success: false, message: 'No order items' });
    }

    // 1. Double check and decrement stock for each product
    for (const item of orderItems) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ success: false, message: `Product with ID ${item.product} not found` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for product: ${product.title}. Only ${product.stock} left.`,
        });
      }
    }

    // Decrement stock
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }

    // 2. Create order with Pay on Delivery (unpaid initially)
    const order = new Order({
      customer: req.user._id,
      orderItems,
      shippingAddress,
      paymentMethod: 'Pay on Delivery',
      totalAmount,
      isPaid: false,
      paymentResult: {
        id: 'COD_' + Math.random().toString(36).substring(2, 11).toUpperCase(),
        status: 'PENDING_DELIVERY',
        update_time: new Date().toISOString(),
        email_address: req.user.email,
      },
    });

    const createdOrder = await order.save();

    res.status(211).json({
      success: true,
      data: createdOrder,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email')
      .populate('orderItems.product', 'title price images');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Authorization: User must be either the buying customer or an artisan of one of the items
    const isCustomer = order.customer._id.toString() === req.user._id.toString();
    const isArtisan = order.orderItems.some(
      (item) => item.artisan.toString() === req.user._id.toString()
    );

    if (!isCustomer && !isArtisan) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order',
      });
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
export const getMyOrders = async (req, res, next) => {
  try {
    let orders;

    if (req.user.role === 'customer') {
      // Customers: Get all orders they placed
      orders = await Order.find({ customer: req.user._id })
        .populate('orderItems.product', 'title price images')
        .sort({ createdAt: -1 });
    } else {
      // Artisans: Get orders that contain their products
      orders = await Order.find({
        'orderItems.artisan': req.user._id,
      })
        .populate('customer', 'name email')
        .populate('orderItems.product', 'title price images')
        .sort({ createdAt: -1 });
      
      // Filter out other artisans' items from the returned list so they only see their products
      orders = orders.map((order) => {
        const orderObj = order.toObject();
        orderObj.orderItems = orderObj.orderItems.filter(
          (item) => item.artisan.toString() === req.user._id.toString()
        );
        // Recalculate total amount for this artisan's subset of items
        orderObj.artisanTotalAmount = orderObj.orderItems.reduce(
          (sum, item) => sum + item.quantity * item.price,
          0
        );
        return orderObj;
      });
    }

    res.json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status (Ship or Deliver)
// @route   PUT /api/orders/:id/status
// @access  Private/Artisan
export const updateOrderStatus = async (req, res, next) => {
  const { status } = req.body; // 'Shipped' or 'Delivered'

  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Verify logged in artisan actually has products in this order
    const hasProduct = order.orderItems.some(
      (item) => item.artisan.toString() === req.user._id.toString()
    );

    if (!hasProduct) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized: This order does not contain any of your items',
      });
    }

    if (!['Shipped', 'Delivered', 'Cancelled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status update' });
    }

    order.status = status;
    if (status === 'Shipped') {
      order.shippedAt = Date.now();
    } else if (status === 'Delivered') {
      order.deliveredAt = Date.now();
      // Pay on Delivery: Once delivered, the payment is completed!
      order.isPaid = true;
      order.paidAt = Date.now();
      if (order.paymentResult) {
        order.paymentResult.status = 'COMPLETED';
      }
    }

    const updatedOrder = await order.save();

    res.json({
      success: true,
      data: updatedOrder,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get artisan sales & analytics data
// @route   GET /api/orders/analytics
// @access  Private/Artisan
export const getArtisanAnalytics = async (req, res, next) => {
  try {
    // 1. Fetch all active orders containing this artisan's products (excluding Cancelled)
    const orders = await Order.find({
      'orderItems.artisan': req.user._id,
      status: { $ne: 'Cancelled' },
    }).populate('orderItems.product', 'title category');

    let totalRevenue = 0;
    let totalItemsSold = 0;
    let categorySales = {};
    let monthlySales = {}; // Key: "YYYY-MM"

    orders.forEach((order) => {
      order.orderItems.forEach((item) => {
        if (item.artisan.toString() === req.user._id.toString()) {
          const revenue = item.quantity * item.price;
          totalRevenue += revenue;
          totalItemsSold += item.quantity;

          // Process categories
          const cat = item.product?.category || 'Uncategorized';
          categorySales[cat] = (categorySales[cat] || 0) + revenue;

          // Process dates
          const date = new Date(order.createdAt);
          const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          monthlySales[monthYear] = (monthlySales[monthYear] || 0) + revenue;
        }
      });
    });

    // Format monthly sales for Recharts: [{ name: 'Jan 2026', Sales: 1200 }]
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const salesOverTime = Object.keys(monthlySales)
      .sort()
      .map((key) => {
        const [year, month] = key.split('-');
        const monthLabel = `${monthNames[parseInt(month) - 1]} ${year}`;
        return {
          name: monthLabel,
          Revenue: Math.round(monthlySales[key] * 100) / 100,
        };
      });

    // Format category sales for Recharts: [{ name: 'Pottery', value: 800 }]
    const salesByCategory = Object.keys(categorySales).map((key) => ({
      name: key,
      value: Math.round(categorySales[key] * 100) / 100,
    }));

    res.json({
      success: true,
      data: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        totalItemsSold,
        ordersCount: orders.length,
        salesOverTime: salesOverTime.length > 0 ? salesOverTime : [{ name: 'No Sales Yet', Revenue: 0 }],
        salesByCategory: salesByCategory.length > 0 ? salesByCategory : [{ name: 'No Sales Yet', value: 0 }],
      },
    });
  } catch (error) {
    next(error);
  }
};
