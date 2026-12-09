const express = require("express");
const router = express.Router();

const Cart = require("../models/Cart");
const Product = require("../models/Product");
const { protect } = require("../middleware/authMiddleware");

// Helper to get or create cart
const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
};

// @desc Get User Cart
// @route GET /api/cart
// @access Private
router.get("/", protect, async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    res.json(cart);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// @desc Add Product To Cart
// @route POST /api/cart/add
// @access Private
router.post("/add", protect, async (req, res) => {
  const { productId, qty } = req.body;
  const quantity = Math.max(1, parseInt(qty, 10) || 1);

  try {
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const cart = await getOrCreateCart(req.user._id);

    const existingIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId.toString()
    );

    if (existingIndex > -1) {
      cart.items[existingIndex].qty += quantity;
      // Update image/price/name if product details changed
      cart.items[existingIndex].price = product.price;
      cart.items[existingIndex].name = product.name;
      cart.items[existingIndex].image = product.imageUrl || "";
    } else {
      cart.items.push({
        product: product._id,
        name: product.name,
        qty: quantity,
        price: product.price,
        image: product.imageUrl || "",
      });
    }

    await cart.save();
    res.json(cart);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// @desc Remove Product From Cart
// @route DELETE /api/cart/remove/:productId
// @access Private
router.delete("/remove/:productId", protect, async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user._id);

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== req.params.productId.toString()
    );

    await cart.save();
    res.json(cart);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// @desc Update Product Quantity in Cart
// @route PUT /api/cart/update/:productId
// @access Private
router.put("/update/:productId", protect, async (req, res) => {
  const newQty = parseInt(req.body.qty, 10);

  try {
    const cart = await getOrCreateCart(req.user._id);

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === req.params.productId.toString()
    );

    if (itemIndex === -1) {
      return res.status(404).json({
        message: "Item not found in cart",
      });
    }

    if (newQty <= 0) {
      cart.items.splice(itemIndex, 1);
    } else {
      cart.items[itemIndex].qty = newQty;
    }

    await cart.save();
    res.json(cart);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// @desc Clear Cart
// @route DELETE /api/cart/clear
// @access Private
router.delete("/clear", protect, async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    cart.items = [];
    await cart.save();
    res.json(cart);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;
