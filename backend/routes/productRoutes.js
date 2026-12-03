const express = require('express');
const Product = require('../models/Product');
const cloudinary = require('../config/cloudinary');
const upload = require('../middleware/upload');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'shoplite_products' },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
};

// GET /api/products (public, with search, category, minPrice, maxPrice)
router.get('/', async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice } = req.query;
    const filter = {};

    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const products = await Product.find(filter)
      .populate('seller', 'name email')
      .sort({ createdAt: -1 });

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch products' });
  }
});

// POST /api/products (admin & sales only)
router.post(
  '/',
  protect,
  authorizeRoles('admin', 'sales'),
  upload.single('image'),
  async (req, res) => {
    try {
      const { title, description, price, category, stock } = req.body;

      if (!title || !description || !price || !category) {
        return res.status(400).json({ message: 'Please fill in all required fields' });
      }
      if (!req.file) {
        return res.status(400).json({ message: 'Product image is required' });
      }

      const result = await uploadToCloudinary(req.file.buffer);

      const product = await Product.create({
        title,
        description,
        price: Number(price),
        category,
        stock: Number(stock) || 0,
        imageUrl: result.secure_url,
        seller: req.user._id,
      });

      res.status(201).json(product);
    } catch (error) {
      res.status(500).json({ message: error.message || 'Failed to create product' });
    }
  }
);

// PUT /api/products/:id (admin or product owner sales)
router.put(
  '/:id',
  protect,
  authorizeRoles('admin', 'sales'),
  upload.single('image'),
  async (req, res) => {
    try {
      const product = await Product.findById(req.params.id);
      if (!product) {
        return res.status(404).json({ message: 'Product not found' });
      }

      if (
        req.user.role === 'sales' &&
        product.seller.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({ message: 'You can only edit your own products' });
      }

      const { title, description, price, category, stock } = req.body;
      if (title !== undefined) product.title = title;
      if (description !== undefined) product.description = description;
      if (price !== undefined) product.price = Number(price);
      if (category !== undefined) product.category = category;
      if (stock !== undefined) product.stock = Number(stock);

      if (req.file) {
        const result = await uploadToCloudinary(req.file.buffer);
        product.imageUrl = result.secure_url;
      }

      const updated = await product.save();
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: error.message || 'Failed to update product' });
    }
  }
);

// DELETE /api/products/:id (admin or product owner sales)
router.delete(
  '/:id',
  protect,
  authorizeRoles('admin', 'sales'),
  async (req, res) => {
    try {
      const product = await Product.findById(req.params.id);
      if (!product) {
        return res.status(404).json({ message: 'Product not found' });
      }

      if (
        req.user.role === 'sales' &&
        product.seller.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({ message: 'You can only delete your own products' });
      }

      await product.deleteOne();
      res.json({ message: 'Product deleted' });
    } catch (error) {
      res.status(500).json({ message: error.message || 'Failed to delete product' });
    }
  }
);

module.exports = router;
