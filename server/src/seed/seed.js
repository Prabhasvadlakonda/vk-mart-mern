import path from "node:path";
import fs from "node:fs";
import { Admin } from "../models/Admin.js";
import { Category } from "../models/Category.js";
import { Product } from "../models/Product.js";
import { Order } from "../models/Order.js";
import { env } from "../config/env.js";
import { connectDB, disconnectDB } from "../config/db.js";
import { categories, products } from "./data.js";

// Resolve bundled images from the workspace regardless of whether the process
// was started in the repo root or in server/ (npm workspaces use server/).
const imageDirs = [
  path.resolve(process.cwd(), "../client/public/products"),
  path.resolve(process.cwd(), "../client/dist/products"),
  path.resolve(process.cwd(), "client/public/products"),
  path.resolve(process.cwd(), "client/dist/products"),
];

/**
 * Prefer the bundled local product photos (reliable, fast, no hotlinking).
 * Falls back to the curated remote image when a local file is missing.
 *
 * Inside a Netlify Function the client folder is not part of the bundle, but
 * the deployed site always serves /products/<slug>.jpg from client/public.
 */
const localImage = (slug) => {
  const exists = imageDirs.some((dir) => fs.existsSync(path.join(dir, `${slug}.jpg`)));
  return exists || env.isServerless ? `/products/${slug}.jpg` : null;
};

const CATEGORY_COVER = {
  "fresh-vegetables": "tomato-hybrid",
  "leafy-greens": "spinach-palak",
  "roots-tubers": "carrot-desi",
  "exotic-vegetables": "broccoli",
  "herbs-seasoning": "coriander",
};

const catalogue = products.map((product) => ({
  ...product,
  image: localImage(product.slug) || product.image,
}));

// Netlify can run several cold starts at once against an empty database.
// Treat duplicate-key errors as "another instance already seeded this".
const isDuplicateKeyError = (error) =>
  error?.code === 11000 ||
  (Array.isArray(error?.writeErrors) &&
    error.writeErrors.length > 0 &&
    error.writeErrors.every((item) => item.code === 11000));

export async function ensureSeed({ reset = false } = {}) {
  if (reset) {
    await Promise.all([
      Product.deleteMany({}),
      Category.deleteMany({}),
      Order.deleteMany({}),
    ]);
    console.log("🗑️  Cleared products, categories and orders");
  }

  // Admin account -----------------------------------------------------
  let admin = await Admin.findOne({ email: env.adminEmail }).select("+password");
  if (!admin) {
    try {
      admin = await Admin.create({
        name: env.adminName,
        email: env.adminEmail,
        password: env.adminPassword,
      });
      console.log(`👤 Admin created: ${admin.email}`);
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
      admin = await Admin.findOne({ email: env.adminEmail }).select("+password");
    }
  } else if (reset) {
    admin.name = env.adminName;
    admin.password = env.adminPassword;
    await admin.save();
    console.log(`👤 Admin password reset: ${admin.email}`);
  }

  // Categories --------------------------------------------------------
  for (const category of categories) {
    const cover = CATEGORY_COVER[category.slug];
    const image = (cover && localImage(cover)) || category.image;
    try {
      await Category.findOneAndUpdate(
        { slug: category.slug },
        { ...category, image },
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true,
        }
      );
    } catch (error) {
      // A concurrent upsert already created this category.
      if (!isDuplicateKeyError(error)) throw error;
    }
  }

  // Products ----------------------------------------------------------
  const existingProducts = await Product.countDocuments();
  if (existingProducts === 0 || reset) {
    try {
      await Product.insertMany(catalogue, { ordered: false });
      console.log(`🥕 Seeded ${catalogue.length} products across ${categories.length} categories`);
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
      console.log("🥕 Catalogue seeded by another instance (duplicates ignored)");
    }
  } else {
    console.log(`🥕 Catalogue already has ${existingProducts} products (seed skipped)`);
  }

  return {
    adminEmail: admin?.email || env.adminEmail,
    products: await Product.countDocuments(),
    categories: await Category.countDocuments(),
  };
}

const isDirectRun = process.argv[1] && /seed\.js$/i.test(process.argv[1]);

if (isDirectRun) {
  const reset = process.argv.includes("--reset");
  (async () => {
    try {
      await connectDB();
      await ensureSeed({ reset });
      console.log("✅ Seed complete");
    } catch (error) {
      console.error("❌ Seed failed:", error);
      process.exitCode = 1;
    } finally {
      await disconnectDB();
    }
  })();
}
