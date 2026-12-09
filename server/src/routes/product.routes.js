import { Router } from "express";
import { Product } from "../models/Product.js";
import { asyncHandler, escapeRegex } from "../utils/helpers.js";

const router = Router();

const SORTS = {
  popular: { rating: -1, reviewCount: -1 },
  newest: { createdAt: -1 },
  "price-low": { price: 1 },
  "price-high": { price: -1 },
  discount: { discount: -1 },
};

/**
 * GET /api/products
 * Search, filter, sort and paginate the catalogue.
 */
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const {
      search = "",
      category,
      sort = "popular",
      minPrice,
      maxPrice,
      minRating,
      featured,
      inStock,
    } = req.query;

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(48, Math.max(1, Number(req.query.limit) || 12));

    const query = { isActive: true };

    if (category && category !== "all") query.category = category;
    if (featured === "true") query.featured = true;
    if (inStock === "true") query.stock = { $gt: 0 };

    const price = {};
    if (minPrice !== undefined && minPrice !== "") price.$gte = Number(minPrice);
    if (maxPrice !== undefined && maxPrice !== "") price.$lte = Number(maxPrice);
    if (Object.keys(price).length) query.price = price;

    if (minRating) query.rating = { $gte: Number(minRating) };

    if (String(search).trim()) {
      const rx = new RegExp(escapeRegex(String(search).trim()), "i");
      query.$or = [{ name: rx }, { tags: rx }, { description: rx }];
    }

    const [products, total] = await Promise.all([
      Product.find(query)
        .sort(SORTS[sort] || SORTS.popular)
        .skip((page - 1) * limit)
        .limit(limit),
      Product.countDocuments(query),
    ]);

    res.json({
      products,
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
      limit,
    });
  })
);

/**
 * GET /api/products/:slug
 */
router.get(
  "/:slug",
  asyncHandler(async (req, res) => {
    const product = await Product.findOne({
      slug: req.params.slug.toLowerCase(),
      isActive: true,
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    return res.json({ product });
  })
);

export default router;
