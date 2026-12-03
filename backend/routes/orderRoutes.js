const express = require('express');
const crypto = require('crypto');
const Razorpay = require('razorpay');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

const getRazorpayInstance = () => {
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

// POST /api/orders/create-razorpay-order
router.post('/create-razorpay-order', protect, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }

    const amount = cart.items.reduce((sum, item) => {
      if (!item.product) return sum;
      return sum + item.product.price * item.quantity;
    }, 0);

    if (amount <= 0) {
      return res.status(400).json({ message: 'Invalid cart total' });
    }

    const razorpay = getRazorpayInstance();
    const options = {
      amount: Math.round(amount * 100),
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`,
    };

    const razorpayOrder = await razorpay.orders.create(options);
    res.json({
      keyId: process.env.RAZORPAY_KEY_ID,
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
    });
  } catch (error) {
    const message =
      error?.error?.description || error?.message || 'Failed to create Razorpay order';
    res.status(500).json({ message });
  }
});

// POST /api/orders/verify-payment
router.post('/verify-payment', protect, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: 'Missing payment verification details' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ message: 'Invalid payment signature' });
    }

    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    const orderItems = cart.items
      .filter((item) => item.product !== null)
      .map((item) => ({
        product: item.product._id,
        title: item.product.title,
        price: item.product.price,
        quantity: item.quantity,
        seller: item.product.seller,
      }));

    const totalAmount = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      totalAmount,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      paymentStatus: 'paid',
    });

    cart.items = [];
    await cart.save();

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Payment verification failed' });
  }
});

// GET /api/orders/my-orders
router.get('/my-orders', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch orders' });
  }
});

// GET /api/orders/seller-orders (sales role)
router.get(
  '/seller-orders',
  protect,
  authorizeRoles('sales', 'admin'),
  async (req, res) => {
    try {
      const orders = await Order.find({ 'items.seller': req.user._id })
        .populate('user', 'name email')
        .sort({ createdAt: -1 });

      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: error.message || 'Failed to fetch seller orders' });
    }
  }
);

// GET /api/orders/all (admin role)
router.get('/all', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    const [orders, totalUsers, totalProducts] = await Promise.all([
      Order.find().populate('user', 'name email').sort({ createdAt: -1 }),
      User.countDocuments(),
      Product.countDocuments(),
    ]);

    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);

    res.json({
      orders,
      stats: {
        totalOrders,
        totalRevenue,
        totalUsers,
        totalProducts,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch all orders' });
  }
});

// PUT /api/orders/:id/status (admin role)
router.put('/:id/status', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    const { orderStatus } = req.body;
    const allowed = ['Processing', 'Shipped', 'Delivered'];
    if (!allowed.includes(orderStatus)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.orderStatus = orderStatus;
    await order.save();
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to update order status' });
  }
});

module.exports = router;
