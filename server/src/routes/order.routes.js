import { Router } from "express";
import mongoose from "mongoose";
import { Product } from "../models/Product.js";
import { Order } from "../models/Order.js";
import {
  asyncHandler,
  generateOrderNumber,
  isValidEmail,
  isValidPhone,
  isValidPincode,
} from "../utils/helpers.js";
import { computeTotals } from "../utils/pricing.js";

const router = Router();

function validateOrder(body = {}) {
  const errors = [];
  const customer = body.customer || {};
  const address = body.address || {};

  if (!customer.name || String(customer.name).trim().length < 2) {
    errors.push("Please enter your full name.");
  }
  if (!isValidPhone(customer.phone)) {
    errors.push("Please enter a valid 10-digit mobile number.");
  }
  if (!isValidEmail(customer.email)) {
    errors.push("Please enter a valid email address.");
  }

  if (!address.line1 || String(address.line1).trim().length < 5) {
    errors.push("Please enter your street address.");
  }
  if (!address.city || !String(address.city).trim()) {
    errors.push("Please enter your city.");
  }
  if (!address.state || !String(address.state).trim()) {
    errors.push("Please enter your state.");
  }
  if (!isValidPincode(address.pincode)) {
    errors.push("Please enter a valid 6-digit PIN code.");
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    errors.push("Your cart is empty.");
  }

  if (
    body.paymentMethod &&
    !["cod", "upi", "card"].includes(body.paymentMethod)
  ) {
    errors.push("Please choose a valid payment method.");
  }

  return errors;
}

/**
 * POST /api/orders — place a guest order.
 * Prices, stock and totals are always recalculated on the server.
 */
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const errors = validateOrder(req.body);
    if (errors.length) {
      return res.status(400).json({ message: errors[0], errors });
    }

    const requested = req.body.items.map((item) => ({
      productId: String(item.productId || item.product || ""),
      qty: Math.min(20, Math.max(1, Number(item.qty) || 1)),
    }));

    if (requested.some((item) => !mongoose.isValidObjectId(item.productId))) {
      return res.status(400).json({ message: "One or more cart items are invalid." });
    }

    const ids = [...new Set(requested.map((item) => item.productId))];
    const dbProducts = await Product.find({ _id: { $in: ids }, isActive: true });
    const productMap = new Map(dbProducts.map((p) => [p._id.toString(), p]));

    const orderItems = [];

    for (const item of requested) {
      const product = productMap.get(item.productId);
      if (!product) {
        return res
          .status(409)
          .json({ message: "An item in your cart is no longer available." });
      }
      if (product.stock < item.qty) {
        return res.status(409).json({
          message: `Only ${product.stock} ${product.unit} of ${product.name} left in stock.`,
        });
      }
      orderItems.push({
        product: product._id,
        name: product.name,
        slug: product.slug,
        image: product.image,
        unit: product.unit,
        price: product.price,
        mrp: product.mrp,
        qty: item.qty,
      });
    }

    const totals = computeTotals(orderItems, req.body.couponCode);

    if (totals.couponError) {
      return res.status(400).json({ message: totals.couponError });
    }

    // Decrement stock atomically, rolling back if any line fails.
    const decremented = [];
    for (const item of orderItems) {
      const result = await Product.updateOne(
        { _id: item.product, stock: { $gte: item.qty } },
        { $inc: { stock: -item.qty } }
      );
      if (result.modifiedCount !== 1) {
        await Promise.all(
          decremented.map((done) =>
            Product.updateOne(
              { _id: done.product },
              { $inc: { stock: done.qty } }
            )
          )
        );
        return res.status(409).json({
          message: `${item.name} just went out of stock. Please update your cart.`,
        });
      }
      decremented.push(item);
    }

    let order = null;
    try {
      for (let attempt = 0; attempt < 5 && !order; attempt += 1) {
        try {
          order = await Order.create({
            orderNumber: generateOrderNumber(),
            customer: {
              name: String(req.body.customer.name).trim(),
              phone: String(req.body.customer.phone).trim(),
              email: String(req.body.customer.email || "").trim(),
            },
            address: {
              line1: String(req.body.address.line1).trim(),
              line2: String(req.body.address.line2 || "").trim(),
              landmark: String(req.body.address.landmark || "").trim(),
              city: String(req.body.address.city).trim(),
              state: String(req.body.address.state).trim(),
              pincode: String(req.body.address.pincode).trim(),
            },
            items: orderItems,
            pricing: {
              subtotal: totals.subtotal,
              mrpTotal: totals.mrpTotal,
              productDiscount: totals.productDiscount,
              couponCode: totals.couponCode,
              couponDiscount: totals.couponDiscount,
              deliveryFee: totals.deliveryFee,
              handlingFee: totals.handlingFee,
              total: totals.total,
            },
            paymentMethod: req.body.paymentMethod || "cod",
            paymentStatus:
              (req.body.paymentMethod || "cod") === "cod" ? "pending" : "paid",
            status: "confirmed",
            statusHistory: [{ status: "confirmed", at: new Date() }],
            deliveryNotes: String(req.body.deliveryNotes || "").slice(0, 300),
            estimatedDelivery: new Date(Date.now() + 10 * 60 * 1000),
          });
        } catch (error) {
          if (error.code === 11000) continue;
          throw error;
        }
      }
    } catch (error) {
      await Promise.all(
        decremented.map((done) =>
          Product.updateOne({ _id: done.product }, { $inc: { stock: done.qty } })
        )
      );
      throw error;
    }

    if (!order) {
      await Promise.all(
        decremented.map((done) =>
          Product.updateOne({ _id: done.product }, { $inc: { stock: done.qty } })
        )
      );
      return res
        .status(500)
        .json({ message: "Could not create your order. Please try again." });
    }

    return res.status(201).json({
      message: "Order placed successfully.",
      order,
    });
  })
);

/**
 * GET /api/orders/:orderNumber — public order lookup / tracking.
 */
router.get(
  "/:orderNumber",
  asyncHandler(async (req, res) => {
    const orderNumber = String(req.params.orderNumber).toUpperCase().trim();
    const order = await Order.findOne({ orderNumber });

    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    return res.json({ order });
  })
);

export default router;
