const express = require('express');
const Cart = require('../models/Cart');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/cart
router.get('/', protect, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart) {
      return res.json({ items: [] });
    }
    // Filter out any deleted products
    const validItems = cart.items.filter((item) => item.product !== null);
    res.json({ items: validItems });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch cart' });
  }
});

// POST /api/cart (add or update item quantity)
router.post('/', protect, async (req, res) => {
  try {
    const { productId, quantity, increment } = req.body;
    if (!productId) {
      return res.status(400).json({ message: 'productId is required' });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existingIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );

    if (existingIndex > -1) {
      if (increment) {
        cart.items[existingIndex].quantity += Number(increment);
      } else if (quantity !== undefined) {
        const newQty = Number(quantity);
        if (newQty <= 0) {
          cart.items.splice(existingIndex, 1);
        } else {
          cart.items[existingIndex].quantity = newQty;
        }
      } else {
        cart.items[existingIndex].quantity += 1;
      }
    } else {
      const initialQty = Number(quantity || increment || 1);
      if (initialQty > 0) {
        cart.items.push({ product: productId, quantity: initialQty });
      }
    }

    await cart.save();
    await cart.populate('items.product');
    res.json({ items: cart.items.filter((item) => item.product !== null) });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to update cart' });
  }
});

// DELETE /api/cart/:productId
router.delete('/:productId', protect, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.json({ items: [] });
    }

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== req.params.productId
    );
    await cart.save();
    await cart.populate('items.product');
    res.json({ items: cart.items.filter((item) => item.product !== null) });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to remove item from cart' });
  }
});

module.exports = router;
