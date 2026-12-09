import { Router } from "express";
import { Category } from "../models/Category.js";
import { Product } from "../models/Product.js";
import { Order, ORDER_STATUSES } from "../models/Order.js";
import {
  asyncHandler,
  escapeRegex,
  slugify,
} from "../utils/helpers.js";

const router = Router();

/* ------------------------------------------------------------------ utils */

async function uniqueSlug(name, excludeId) {
  const base = slugify(name) || `product-${Date.now()}`;
  let slug = base;
  let suffix = 2;
  const filter = excludeId ? { _id: { $ne: excludeId } } : {};
  while (await Product.exists({ ...filter, slug })) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  return slug;
}

function parseProductBody(body = {}) {
  const data = {};

  const strings = [
    "name",
    "category",
    "unit",
    "image",
    "description",
    "origin",
    "badge",
  ];
  for (const field of strings) {
    if (body[field] !== undefined) data[field] = String(body[field]).trim();
  }

  const numbers = ["price", "mrp", "stock", "rating", "reviewCount"];
  for (const field of numbers) {
    if (body[field] !== undefined && body[field] !== "") {
      data[field] = Number(body[field]);
    }
  }

  if (body.tags !== undefined) {
    data.tags = Array.isArray(body.tags)
      ? body.tags.map((tag) => String(tag).trim()).filter(Boolean)
      : String(body.tags)
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean);
  }

  if (body.featured !== undefined) {
    data.featured = body.featured === true || body.featured === "true";
  }
  if (body.isActive !== undefined) {
    data.isActive = body.isActive === true || body.isActive === "true";
  }

  return data;
}

function validateProductNumbers(data, existing) {
  const price = data.price !== undefined ? data.price : existing?.price;
  const mrp = data.mrp !== undefined ? data.mrp : existing?.mrp;

  if (price !== undefined && (!Number.isFinite(price) || price <= 0)) {
    return "Price must be greater than zero.";
  }
  if (mrp !== undefined && (!Number.isFinite(mrp) || mrp <= 0)) {
    return "MRP must be greater than zero.";
  }
  if (price !== undefined && mrp !== undefined && mrp < price) {
    return "MRP cannot be lower than the selling price.";
  }
  if (
    data.stock !== undefined &&
    (!Number.isFinite(data.stock) || data.stock < 0)
  ) {
    return "Stock cannot be negative.";
  }
  if (
    data.rating !== undefined &&
    (!Number.isFinite(data.rating) || data.rating < 0 || data.rating > 5)
  ) {
    return "Rating must be between 0 and 5.";
  }
  return null;
}

/* --------------------------------------------------------------- overview */

router.get(
  "/stats",
  asyncHandler(async (_req, res) => {
    const notCancelled = { status: { $ne: "cancelled" } };

    const today = new Date();
    const startOfToday = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
    );
    const weekStart = new Date(startOfToday);
    weekStart.setUTCDate(weekStart.getUTCDate() - 6);

    const [
      totalOrders,
      revenueAgg,
      totalProducts,
      ordersToday,
      pendingOrders,
      deliveredOrders,
      lowStock,
      recentOrders,
      statusAgg,
      topProducts,
      salesAgg,
      customerPhones,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.aggregate([
        { $match: notCancelled },
        {
          $group: {
            _id: null,
            revenue: { $sum: "$pricing.total" },
            avgOrderValue: { $avg: "$pricing.total" },
          },
        },
      ]),
      Product.countDocuments({ isActive: true }),
      Order.countDocuments({ createdAt: { $gte: startOfToday } }),
      Order.countDocuments({
        status: { $in: ["confirmed", "packed", "out_for_delivery"] },
      }),
      Order.countDocuments({ status: "delivered" }),
      Product.find({ isActive: true, stock: { $lte: 15 } })
        .sort({ stock: 1 })
        .limit(6),
      Order.find().sort({ createdAt: -1 }).limit(6),
      Order.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Order.aggregate([
        { $match: notCancelled },
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.product",
            name: { $first: "$items.name" },
            image: { $first: "$items.image" },
            units: { $sum: "$items.qty" },
            revenue: {
              $sum: { $multiply: ["$items.price", "$items.qty"] },
            },
          },
        },
        { $sort: { units: -1 } },
        { $limit: 5 },
      ]),
      Order.aggregate([
        {
          $match: {
            ...notCancelled,
            createdAt: { $gte: weekStart },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
            },
            revenue: { $sum: "$pricing.total" },
            orders: { $sum: 1 },
          },
        },
      ]),
      Order.distinct("customer.phone"),
    ]);

    const revenue = revenueAgg[0]?.revenue || 0;
    const avgOrderValue = revenueAgg[0]?.avgOrderValue || 0;

    const dayMap = new Map(salesAgg.map((row) => [row._id, row]));
    const salesByDay = [];
    for (let i = 6; i >= 0; i -= 1) {
      const day = new Date(startOfToday);
      day.setUTCDate(day.getUTCDate() - i);
      const key = day.toISOString().slice(0, 10);
      const match = dayMap.get(key);
      salesByDay.push({
        date: key,
        label: day.toLocaleDateString("en-IN", {
          weekday: "short",
          timeZone: "UTC",
        }),
        revenue: match?.revenue || 0,
        orders: match?.orders || 0,
      });
    }

    const statusBreakdown = ORDER_STATUSES.map((status) => ({
      status,
      count: statusAgg.find((row) => row._id === status)?.count || 0,
    }));

    res.json({
      revenue,
      avgOrderValue,
      totalOrders,
      totalProducts,
      totalCustomers: customerPhones.length,
      ordersToday,
      pendingOrders,
      deliveredOrders,
      lowStock,
      recentOrders,
      statusBreakdown,
      topProducts,
      salesByDay,
    });
  })
);

/* --------------------------------------------------------------- products */

router.get(
  "/products",
  asyncHandler(async (req, res) => {
    const { search = "", category, status = "all" } = req.query;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 100));

    const query = {};
    if (category && category !== "all") query.category = category;
    if (status === "active") query.isActive = true;
    if (status === "inactive") query.isActive = false;
    if (status === "out-of-stock") query.stock = 0;
    if (status === "low-stock") query.stock = { $gt: 0, $lte: 15 };

    if (String(search).trim()) {
      const rx = new RegExp(escapeRegex(String(search).trim()), "i");
      query.$or = [{ name: rx }, { tags: rx }, { category: rx }];
    }

    const [products, total] = await Promise.all([
      Product.find(query)
        .sort({ createdAt: -1, name: 1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Product.countDocuments(query),
    ]);

    res.json({
      products,
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
    });
  })
);

router.post(
  "/products",
  asyncHandler(async (req, res) => {
    const data = parseProductBody(req.body);

    const required = ["name", "category", "unit", "price", "mrp", "image"];
    const missing = required.filter((field) => !data[field]);
    if (missing.length) {
      return res
        .status(400)
        .json({ message: `Missing required field(s): ${missing.join(", ")}` });
    }

    const category = await Category.findOne({ slug: data.category });
    if (!category) {
      return res.status(400).json({ message: "Choose a valid category." });
    }

    const numberError = validateProductNumbers(data);
    if (numberError) return res.status(400).json({ message: numberError });

    data.slug = await uniqueSlug(data.name);
    data.tags = data.tags || [];

    const product = await Product.create(data);
    res.status(201).json({ message: "Product created.", product });
  })
);

router.put(
  "/products/:id",
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    const data = parseProductBody(req.body);

    if (data.category) {
      const category = await Category.findOne({ slug: data.category });
      if (!category) {
        return res.status(400).json({ message: "Choose a valid category." });
      }
    }

    const numberError = validateProductNumbers(data, product);
    if (numberError) return res.status(400).json({ message: numberError });

    if (data.name && data.name !== product.name) {
      product.slug = await uniqueSlug(data.name, product._id);
    }

    Object.assign(product, data);
    await product.save();

    res.json({ message: "Product updated.", product });
  })
);

router.delete(
  "/products/:id",
  asyncHandler(async (req, res) => {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }
    res.json({ message: `${product.name} deleted.` });
  })
);

/* ----------------------------------------------------------------- orders */

router.get(
  "/orders",
  asyncHandler(async (req, res) => {
    const { search = "", status = "all" } = req.query;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));

    const query = {};
    if (status !== "all" && ORDER_STATUSES.includes(status)) {
      query.status = status;
    }

    if (String(search).trim()) {
      const rx = new RegExp(escapeRegex(String(search).trim()), "i");
      query.$or = [
        { orderNumber: rx },
        { "customer.name": rx },
        { "customer.phone": rx },
        { "customer.email": rx },
      ];
    }

    const [orders, total] = await Promise.all([
      Order.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Order.countDocuments(query),
    ]);

    res.json({
      orders,
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
    });
  })
);

router.get(
  "/orders/:id",
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found." });
    res.json({ order });
  })
);

router.patch(
  "/orders/:id/status",
  asyncHandler(async (req, res) => {
    const { status } = req.body || {};
    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Status must be one of: ${ORDER_STATUSES.join(", ")}`,
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found." });

    if (order.status === status) {
      return res.json({ message: "Status unchanged.", order });
    }

    // Returning cancelled orders to the kitchen: take stock back out.
    if (order.status === "cancelled" && status !== "cancelled") {
      const taken = [];
      for (const item of order.items) {
        const result = await Product.updateOne(
          { _id: item.product, stock: { $gte: item.qty } },
          { $inc: { stock: -item.qty } }
        );
        if (result.modifiedCount !== 1) {
          await Promise.all(
            taken.map((done) =>
              Product.updateOne(
                { _id: done.product },
                { $inc: { stock: done.qty } }
              )
            )
          );
          return res.status(409).json({
            message: `Not enough stock to reopen this order (${item.name}).`,
          });
        }
        taken.push(item);
      }
    }

    // Cancelling an order releases its stock.
    if (status === "cancelled" && order.status !== "cancelled") {
      await Promise.all(
        order.items.map((item) =>
          Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.qty } }
          )
        )
      );
    }

    order.status = status;
    if (status === "delivered" && order.paymentMethod === "cod") {
      order.paymentStatus = "paid";
    }
    if (status === "cancelled" && order.paymentStatus === "paid") {
      order.paymentStatus = "refunded";
    }
    order.statusHistory.push({ status, at: new Date() });
    await order.save();

    res.json({ message: `Order marked ${status.replaceAll("_", " ")}.`, order });
  })
);

export default router;
