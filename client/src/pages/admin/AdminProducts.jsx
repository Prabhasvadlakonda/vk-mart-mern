import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  Filter,
  Image as ImageIcon,
  Package,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { api, getErrorMessage } from "../../lib/api";
import { formatINR } from "../../lib/format";
import { cn } from "../../lib/cn";
import { useToast } from "../../context/ToastContext";
import ProductImage from "../../components/ProductImage";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";
import Modal from "../../components/ui/Modal";
import { Field, Input, Select, Textarea } from "../../components/ui/Field";

const STATUS_TABS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Hidden" },
  { value: "low-stock", label: "Low stock" },
  { value: "out-of-stock", label: "Sold out" },
];

const BADGES = ["", "Bestseller", "Organic", "New", "Fresh pick", "Chef's pick"];

const emptyForm = {
  name: "",
  category: "fresh-vegetables",
  unit: "500 g",
  price: "",
  mrp: "",
  stock: "",
  rating: "4.2",
  reviewCount: "0",
  image: "",
  description: "",
  origin: "India",
  tags: "",
  badge: "",
  featured: false,
  isActive: true,
};

const toForm = (product) => ({
  name: product.name || "",
  category: product.category || "fresh-vegetables",
  unit: product.unit || "500 g",
  price: String(product.price ?? ""),
  mrp: String(product.mrp ?? ""),
  stock: String(product.stock ?? 0),
  rating: String(product.rating ?? 4.2),
  reviewCount: String(product.reviewCount ?? 0),
  image: product.image || "",
  description: product.description || "",
  origin: product.origin || "India",
  tags: Array.isArray(product.tags) ? product.tags.join(", ") : "",
  badge: product.badge || "",
  featured: Boolean(product.featured),
  isActive: product.isActive !== false,
});

function ProductForm({ form, categories, onChange, onSubmit, submitting, error }) {
  const set = (field) => (event) => {
    const value = event.target.type === "checkbox" ? event.target.checked : event.target.value;
    onChange(field, value);
  };

  return (
    <form id="product-form" onSubmit={onSubmit} className="space-y-5">
      {error ? (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-semibold text-rose-700">
          {error}
        </p>
      ) : null}

      <div className="flex items-center gap-3 rounded-2xl border border-ink-100 bg-ink-50/60 p-3">
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-white bg-white shadow-sm">
          <ProductImage
            product={{ image: form.image, name: form.name, category: form.category }}
            className="h-full w-full"
          />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-extrabold text-ink-900">Image preview</p>
          <p className="mt-0.5 text-[10px] leading-4 text-ink-400">
            Paste a direct image URL. If it fails to load, an emoji fallback is shown.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Product name" htmlFor="product-name" required className="sm:col-span-2">
          <Input
            id="product-name"
            value={form.name}
            onChange={set("name")}
            placeholder="e.g. Baby Spinach"
            maxLength={90}
          />
        </Field>

        <Field label="Category" htmlFor="product-category" required>
          <Select id="product-category" value={form.category} onChange={set("category")}>
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Pack size / unit" htmlFor="product-unit" required>
          <Input
            id="product-unit"
            value={form.unit}
            onChange={set("unit")}
            placeholder="e.g. 500 g, 1 kg, 1 bunch"
          />
        </Field>

        <Field label="Selling price (₹)" htmlFor="product-price" required>
          <Input
            id="product-price"
            type="number"
            min="1"
            step="1"
            value={form.price}
            onChange={set("price")}
            placeholder="e.g. 39"
          />
        </Field>

        <Field
          label="MRP (₹)"
          htmlFor="product-mrp"
          required
          hint="Must be at least the selling price."
        >
          <Input
            id="product-mrp"
            type="number"
            min="1"
            step="1"
            value={form.mrp}
            onChange={set("mrp")}
            placeholder="e.g. 49"
          />
        </Field>

        <Field label="Stock available" htmlFor="product-stock" required>
          <Input
            id="product-stock"
            type="number"
            min="0"
            step="1"
            value={form.stock}
            onChange={set("stock")}
            placeholder="e.g. 40"
          />
        </Field>

        <Field label="Badge (optional)" htmlFor="product-badge">
          <Select id="product-badge" value={form.badge} onChange={set("badge")}>
            {BADGES.map((badge) => (
              <option key={badge || "none"} value={badge}>
                {badge || "No badge"}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Rating (0–5)" htmlFor="product-rating">
          <Input
            id="product-rating"
            type="number"
            min="0"
            max="5"
            step="0.1"
            value={form.rating}
            onChange={set("rating")}
          />
        </Field>

        <Field label="Review count" htmlFor="product-reviews">
          <Input
            id="product-reviews"
            type="number"
            min="0"
            step="1"
            value={form.reviewCount}
            onChange={set("reviewCount")}
          />
        </Field>

        <Field label="Origin" htmlFor="product-origin">
          <Input
            id="product-origin"
            value={form.origin}
            onChange={set("origin")}
            placeholder="e.g. Ooty, Tamil Nadu"
          />
        </Field>

        <Field label="Tags" htmlFor="product-tags" hint="Comma separated, e.g. salad, crunchy">
          <Input
            id="product-tags"
            value={form.tags}
            onChange={set("tags")}
            placeholder="salad, crunchy, local"
          />
        </Field>

        <Field
          label="Image URL"
          htmlFor="product-image"
          required
          className="sm:col-span-2"
        >
          <Input
            id="product-image"
            value={form.image}
            onChange={set("image")}
            placeholder="https://example.com/spinach.jpg"
          />
        </Field>

        <Field
          label="Description"
          htmlFor="product-description"
          className="sm:col-span-2"
        >
          <Textarea
            id="product-description"
            value={form.description}
            onChange={set("description")}
            placeholder="What makes this vegetable great?"
            maxLength={600}
          />
        </Field>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="flex flex-1 cursor-pointer items-center gap-2.5 rounded-xl border border-ink-200 px-3 py-2.5">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={set("featured")}
            className="h-4 w-4 rounded border-ink-300 text-brand-600 accent-brand-600"
          />
          <span className="text-xs font-bold text-ink-700">Featured on homepage</span>
        </label>
        <label className="flex flex-1 cursor-pointer items-center gap-2.5 rounded-xl border border-ink-200 px-3 py-2.5">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={set("isActive")}
            className="h-4 w-4 rounded border-ink-300 text-brand-600 accent-brand-600"
          />
          <span className="text-xs font-bold text-ink-700">Visible in shop</span>
        </label>
      </div>

      <button type="submit" disabled={submitting} className="hidden" aria-hidden />
    </form>
  );
}

export default function AdminProducts() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [data, setData] = useState({ products: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [refresh, setRefresh] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  useEffect(() => {
    api
      .get("/categories")
      .then(({ data: response }) => setCategories(response.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = { limit: 200 };
      if (query) params.search = query;
      if (status !== "all") params.status = status;
      if (category !== "all") params.category = category;
      const { data: response } = await api.get("/admin/products", { params });
      setData({ products: response.products || [], total: response.total || 0 });
    } catch (err) {
      setError(getErrorMessage(err, "Could not load products."));
    } finally {
      setLoading(false);
    }
  }, [query, status, category, refresh]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError("");
    setFormOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setForm(toForm(product));
    setFormError("");
    setFormOpen(true);
  };

  const changeForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    setFormError("");

    if (!form.name.trim()) return setFormError("Product name is required.");
    if (!form.image.trim()) return setFormError("An image URL is required.");
    if (!Number(form.price) || Number(form.price) <= 0) {
      return setFormError("Enter a valid selling price.");
    }
    if (!Number(form.mrp) || Number(form.mrp) <= 0) {
      return setFormError("Enter a valid MRP.");
    }
    if (Number(form.mrp) < Number(form.price)) {
      return setFormError("MRP cannot be lower than the selling price.");
    }

    const payload = {
      ...form,
      price: Number(form.price),
      mrp: Number(form.mrp),
      stock: Number(form.stock) || 0,
      rating: Number(form.rating) || 0,
      reviewCount: Number(form.reviewCount) || 0,
      tags: form.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    };

    setSaving(true);
    try {
      if (editing) {
        await api.put(`/admin/products/${editing._id}`, payload);
        toast.success(`${form.name} updated.`);
      } else {
        await api.post("/admin/products", payload);
        toast.success(`${form.name} added to the catalogue.`);
      }
      setFormOpen(false);
      setRefresh((value) => value + 1);
    } catch (err) {
      setFormError(getErrorMessage(err, "Could not save this product."));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await api.delete(`/admin/products/${deleting._id}`);
      toast.success(`${deleting.name} deleted.`);
      setDeleting(null);
      setRefresh((value) => value + 1);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete this product."));
    } finally {
      setDeleteBusy(false);
    }
  };

  const categoryName = useMemo(() => {
    const map = new Map(categories.map((item) => [item.slug, item.name]));
    return (slug) => map.get(slug) || slug;
  }, [categories]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-600">
            Catalogue
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
            Products
          </h1>
          <p className="mt-1 text-xs font-medium text-ink-500 sm:text-sm">
            {data.total} products · update prices, stock and visibility.
          </p>
        </div>
        <Button onClick={openCreate} size="sm">
          <Plus className="h-4 w-4" /> Add product
        </Button>
      </div>

      <div className="rounded-3xl border border-ink-100 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, tag or category…"
              aria-label="Search products"
              className="field h-11 pl-10"
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full bg-ink-100 text-ink-500"
              >
                <X className="h-3 w-3" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2">
            <label className="relative inline-flex h-11 items-center rounded-xl border border-ink-200 bg-white pl-9 pr-2 text-xs">
              <Filter className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-ink-400" />
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                aria-label="Filter by category"
                className="h-full appearance-none bg-transparent pr-5 font-bold text-ink-800 outline-none"
              >
                <option value="all">All categories</option>
                {categories.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="mt-3 flex gap-1.5 overflow-x-auto no-scrollbar">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatus(tab.value)}
              className={cn(
                "whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-extrabold transition",
                status === tab.value
                  ? "bg-brand-700 text-white shadow-sm"
                  : "bg-ink-50 text-ink-500 hover:bg-ink-100 hover:text-ink-800"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-xs font-semibold text-rose-700">
          {error}
          <button type="button" onClick={load} className="ml-2 underline">
            Retry
          </button>
        </div>
      ) : null}

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="skeleton h-16 rounded-2xl" />
          ))}
        </div>
      ) : data.products.length === 0 ? (
        <EmptyState
          emoji="🥕"
          title="No products match"
          description="Try another search or filter, or add a brand-new vegetable to the catalogue."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> Add a product
            </Button>
          }
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-sm lg:block">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-ink-100 bg-ink-50/60 text-[10px] font-extrabold uppercase tracking-[0.08em] text-ink-400">
                  <th className="px-5 py-3">Product</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3">Price</th>
                  <th className="px-3 py-3">Stock</th>
                  <th className="px-3 py-3">Rating</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {data.products.map((product) => (
                  <tr key={product._id} className="transition hover:bg-ink-50/50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-ink-100">
                          <ProductImage product={product} className="h-full w-full" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-extrabold text-ink-900">
                            {product.name}
                          </p>
                          <p className="text-[10px] text-ink-400">{product.unit}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-[11px] font-semibold text-ink-600">
                      {categoryName(product.category)}
                    </td>
                    <td className="px-3 py-3">
                      <p className="text-xs font-extrabold text-ink-900">
                        {formatINR(product.price)}
                      </p>
                      {product.mrp > product.price ? (
                        <p className="text-[10px] text-ink-400 line-through">
                          {formatINR(product.mrp)}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2 py-0.5 text-[10px] font-extrabold ring-1 ring-inset",
                          product.stock === 0
                            ? "bg-rose-50 text-rose-600 ring-rose-200"
                            : product.stock <= 15
                              ? "bg-amber-50 text-amber-700 ring-amber-200"
                              : "bg-brand-50 text-brand-700 ring-brand-200"
                        )}
                      >
                        {product.stock} left
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-ink-700">
                        <Star className="h-3 w-3 fill-sun-400 text-sun-400" />
                        {Number(product.rating).toFixed(1)}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <Badge tone={product.isActive ? "green" : "neutral"} dot>
                        {product.isActive ? "Active" : "Hidden"}
                      </Badge>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          aria-label={`Edit ${product.name}`}
                          className="grid h-8 w-8 place-items-center rounded-lg text-ink-500 transition hover:bg-brand-50 hover:text-brand-700"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(product)}
                          aria-label={`Delete ${product.name}`}
                          className="grid h-8 w-8 place-items-center rounded-lg text-ink-400 transition hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-2.5 lg:hidden">
            {data.products.map((product) => (
              <div
                key={product._id}
                className="rounded-2xl border border-ink-100 bg-white p-3 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-ink-100">
                    <ProductImage product={product} className="h-full w-full" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-extrabold text-ink-900">
                          {product.name}
                        </p>
                        <p className="text-[10px] text-ink-400">
                          {categoryName(product.category)} · {product.unit}
                        </p>
                      </div>
                      <Badge tone={product.isActive ? "green" : "neutral"}>
                        {product.isActive ? "Active" : "Hidden"}
                      </Badge>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-semibold text-ink-500">
                      <span className="font-extrabold text-ink-900">
                        {formatINR(product.price)}
                      </span>
                      <span
                        className={cn(
                          product.stock === 0
                            ? "text-rose-600"
                            : product.stock <= 15
                              ? "text-amber-600"
                              : "text-brand-700"
                        )}
                      >
                        {product.stock} in stock
                      </span>
                      <span className="inline-flex items-center gap-0.5">
                        <Star className="h-2.5 w-2.5 fill-sun-400 text-sun-400" />
                        {Number(product.rating).toFixed(1)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mt-2.5 flex gap-2 border-t border-ink-100 pt-2.5">
                  <Button
                    variant="outline"
                    size="xs"
                    className="flex-1"
                    onClick={() => openEdit(product)}
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </Button>
                  <Button
                    variant="danger-soft"
                    size="xs"
                    onClick={() => setDeleting(product)}
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Create / edit modal */}
      <Modal
        open={formOpen}
        onClose={() => {
          if (!saving) setFormOpen(false);
        }}
        title={editing ? `Edit ${editing.name}` : "Add a new product"}
        description={
          editing
            ? "Update details, pricing and stock levels."
            : "Fill in the details to list a new vegetable."
        }
        size="lg"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setFormOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" form="product-form" size="sm" loading={saving}>
              {editing ? "Save changes" : "Create product"}
            </Button>
          </div>
        }
      >
        <ProductForm
          form={form}
          categories={categories}
          onChange={changeForm}
          onSubmit={submit}
          submitting={saving}
          error={formError}
        />
      </Modal>

      {/* Delete confirm */}
      <Modal
        open={Boolean(deleting)}
        onClose={() => {
          if (!deleteBusy) setDeleting(null);
        }}
        title="Delete this product?"
        description="This can't be undone."
        size="sm"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDeleting(null)}
              disabled={deleteBusy}
            >
              Keep it
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={confirmDelete}
              loading={deleteBusy}
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete product
            </Button>
          </div>
        }
      >
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-rose-50 text-rose-600">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <p className="text-sm leading-6 text-ink-600">
            <span className="font-extrabold text-ink-900">{deleting?.name}</span> will be
            removed from the catalogue and the storefront. Past orders keep their records.
          </p>
        </div>
      </Modal>
    </div>
  );
}
