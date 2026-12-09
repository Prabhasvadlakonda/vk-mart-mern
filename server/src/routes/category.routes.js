import { Router } from "express";
import { Category } from "../models/Category.js";
import { Product } from "../models/Product.js";
import { asyncHandler } from "../utils/helpers.js";

const router = Router();

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const [categories, counts] = await Promise.all([
      Category.find().sort({ order: 1, name: 1 }),
      Product.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = Object.fromEntries(counts.map((row) => [row._id, row.count]));

    res.json({
      categories: categories.map((category) => ({
        ...category.toJSON(),
        productCount: countMap[category.slug] || 0,
      })),
    });
  })
);

export default router;
