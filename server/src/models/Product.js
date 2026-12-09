import mongoose from "mongoose";

export const slugify = (value = "") =>
  value
    .toString()
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 90 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: String, required: true, index: true },
    unit: { type: String, required: true, default: "500 g", trim: true },
    price: { type: Number, required: true, min: 1 },
    mrp: { type: Number, required: true, min: 1 },
    discount: { type: Number, default: 0, min: 0, max: 95 },
    rating: { type: Number, default: 4.2, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    image: { type: String, required: true },
    description: { type: String, default: "", maxlength: 600 },
    origin: { type: String, default: "India" },
    tags: { type: [String], default: [] },
    badge: { type: String, default: "" },
    featured: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

productSchema.virtual("inStock").get(function () {
  return this.stock > 0;
});

productSchema.index({ name: "text", tags: "text", description: "text" });

productSchema.pre("validate", function (next) {
  if (!this.slug && this.name) this.slug = slugify(this.name);
  if (this.mrp && this.price) {
    this.discount = Math.max(
      0,
      Math.min(95, Math.round(((this.mrp - this.price) / this.mrp) * 100))
    );
  }
  next();
});

export const Product = mongoose.model("Product", productSchema);
