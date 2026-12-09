const express = require("express");
const router = express.Router();

const Order = require("../models/Order");
const Cart = require("../models/Cart");
const { protect } = require("../middleware/authMiddleware");

// @desc Place a new order
// @route POST /api/orders
// @access Private
router.post("/", protect, async (req, res) => {
  try {
    const { shippingAddress } = req.body;

    if (
      !shippingAddress ||
      !shippingAddress.street ||
      !shippingAddress.city ||
      !shippingAddress.state ||
      !shippingAddress.zipCode ||
      !shippingAddress.country
    ) {
      return res.status(400).json({
        message: "Complete shipping address (street, city, state, zipCode, country) is required",
      });
    }

    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        message: "Cart is empty. Please add items before placing an order.",
      });
    }

    const totalAmount = cart.items.reduce(
      (total, item) => total + item.price * item.qty,
      0
    );

    const order = await Order.create({
      user: req.user._id,
      orderDate: new Date(),
      totalAmount,
      status: "Pending",
      shippingAddress,
      items: cart.items.map((item) => ({
        product: item.product,
        quantity: item.qty,
        priceAtPurchase: item.price,
      })),
    });

    // Clear cart after placing order
    cart.items = [];
    await cart.save();

    const populatedOrder = await Order.findById(order._id).populate("items.product");

    res.status(201).json(populatedOrder);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// @desc Get logged-in user's orders
// @route GET /api/orders
// @access Private
router.get("/", protect, async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id,
    })
      .populate("items.product")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// @desc Get single order by ID
// @route GET /api/orders/:id
// @access Private
router.get("/:id", protect, async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate("items.product");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;
