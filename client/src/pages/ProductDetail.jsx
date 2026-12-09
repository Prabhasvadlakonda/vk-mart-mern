import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  ChevronRight,
  Clock3,
  Leaf,
  MapPin,
  PackageCheck,
  RotateCcw,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { api, getErrorMessage } from "../lib/api";
import { formatINR } from "../lib/format";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import ProductImage from "../components/ProductImage";
import ProductCard from "../components/ProductCard";
import SectionHeading from "../components/SectionHeading";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import QtyStepper from "../components/ui/QtyStepper";
import Rating from "../components/ui/Rating";
import { ProductGridSkeleton } from "../components/ui/Skeleton";

const CATEGORY_LABELS = {
  "fresh-vegetables": "Fresh Vegetables",
  "leafy-greens": "Leafy Greens",
  "roots-tubers": "Roots & Tubers",
  "exotic-vegetables": "Exotic Vegetables",
  "herbs-seasoning": "Herbs & Seasoning",
};

const BENEFITS = [
  { icon: Clock3, title: "10-min delivery", text: "At your door, fast" },
  { icon: Truck, title: "Free over ₹199", text: "On every order" },
  { icon: RotateCcw, title: "Easy returns", text: "Freshness guaranteed" },
];

export default function ProductDetail() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [relatedLoading, setRelatedLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [qty, setQty] = useState(1);
  const [pincode, setPincode] = useState(localStorage.getItem("vkmart_pincode") || "");
  const [pincodeMessage, setPincodeMessage] = useState("");
  const [pincodeError, setPincodeError] = useState("");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [slug]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setProduct(null);
    setRelated([]);
    setRelatedLoading(true);
    setQty(1);

    api
      .get(`/products/${slug}`)
      .then(async ({ data }) => {
        if (!active) return;
        setProduct(data.product);
        setLoading(false);
        try {
          const response = await api.get("/products", {
            params: { category: data.product.category, limit: 6 },
          });
          if (active) {
            setRelated(
              (response.data.products || []).filter(
                (item) => item.slug !== data.product.slug
              ).slice(0, 4)
            );
          }
        } catch {
          // Related products are a nice-to-have; the page still works without them.
        } finally {
          if (active) setRelatedLoading(false);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(getErrorMessage(err, "We couldn't find that vegetable."));
        setLoading(false);
        setRelatedLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const maxQty = useMemo(
    () => Math.max(1, Math.min(Number(product?.stock || 1), 10)),
    [product]
  );

  const handleAdd = () => {
    if (!product) return;
    addItem(product, qty);
    toast.success(`${qty} × ${product.name} added to your cart`);
    setQty(1);
  };

  const checkPincode = (event) => {
    event.preventDefault();
    setPincodeError("");
    setPincodeMessage("");
    if (!/^[1-9]\d{5}$/.test(pincode.trim())) {
      setPincodeError("Enter a valid 6-digit PIN code.");
      return;
    }
    localStorage.setItem("vkmart_pincode", pincode.trim());
    setPincodeMessage(`Great news! We deliver to ${pincode.trim()} in about 10 minutes.`);
  };

  if (loading) {
    return (
      <div className="container-px py-6 sm:py-8">
        <div className="skeleton h-4 w-48 rounded-full" />
        <div className="mt-5 grid gap-8 lg:grid-cols-2">
          <div className="skeleton aspect-square rounded-4xl" />
          <div className="space-y-4">
            <div className="skeleton h-4 w-28 rounded-full" />
            <div className="skeleton h-10 w-3/4 rounded-2xl" />
            <div className="skeleton h-4 w-44 rounded-full" />
            <div className="skeleton h-8 w-40 rounded-full" />
            <div className="skeleton h-24 w-full rounded-3xl" />
            <div className="skeleton h-14 w-full rounded-2xl" />
            <div className="skeleton h-28 w-full rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container-px py-10">
        <EmptyState
          emoji="🥔"
          title="That vegetable wandered off"
          description={error || "We couldn't find this product. It may have sold out or moved."}
          action={
            <Button as={Link} to="/products" variant="primary">
              Browse all vegetables
            </Button>
          }
        />
      </div>
    );
  }

  const soldOut = Number(product.stock) <= 0;
  const savings = product.mrp - product.price;

  return (
    <div className="container-px py-5 sm:py-8">
      <nav className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-ink-400">
        <Link to="/" className="hover:text-brand-700">
          Home
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link to="/products" className="hover:text-brand-700">
          Shop
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link
          to={`/products?category=${product.category}`}
          className="hover:text-brand-700"
        >
          {CATEGORY_LABELS[product.category] || "Vegetables"}
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-ink-700">{product.name}</span>
      </nav>

      <div className="mt-4 grid gap-7 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10">
        <div>
          <div className="group relative overflow-hidden rounded-[2rem] border border-ink-100 bg-white p-2.5 shadow-soft sm:p-3">
            <ProductImage
              product={product}
              eager
              className="aspect-square rounded-[1.55rem]"
            />
            <div className="absolute left-5 top-5 flex flex-col items-start gap-2 sm:left-6 sm:top-6">
              {product.badge ? <Badge tone="lime">{product.badge}</Badge> : null}
              {product.discount > 0 ? (
                <span className="rounded-full bg-ink-900/90 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-white">
                  Save {product.discount}%
                </span>
              ) : null}
            </div>
            <Rating
              value={product.rating}
              className="absolute right-5 top-5 text-[11px] sm:right-6 sm:top-6"
            />
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2">
            {BENEFITS.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="rounded-2xl border border-ink-100 bg-white p-3 text-center shadow-sm"
              >
                <span className="mx-auto grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-brand-700">
                  <Icon className="h-4 w-4" />
                </span>
                <p className="mt-2 text-[10px] font-extrabold leading-4 text-ink-900">
                  {title}
                </p>
                <p className="text-[9px] font-medium text-ink-400">{text}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/products?category=${product.category}`}
              className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-700 hover:text-brand-900"
            >
              {CATEGORY_LABELS[product.category] || "Fresh vegetables"}
            </Link>
            <span className="h-1 w-1 rounded-full bg-ink-300" />
            <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-ink-400">
              {product.unit}
            </span>
          </div>

          <h1 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight text-ink-900 sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-700 px-2.5 py-1 text-xs font-extrabold text-white">
              {Number(product.rating).toFixed(1)}
              <span className="text-sun-300">★</span>
            </span>
            <span className="text-xs font-semibold text-ink-500">
              {product.reviewCount.toLocaleString("en-IN")} verified reviews
            </span>
            <span className="flex items-center gap-1 text-xs font-semibold text-ink-500">
              <Leaf className="h-3.5 w-3.5 text-brand-600" />
              {product.origin || "India"}
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-end gap-3 border-b border-ink-100 pb-5">
            <span className="text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
              {formatINR(product.price)}
            </span>
            {product.mrp > product.price ? (
              <span className="pb-1 text-base font-medium text-ink-400 line-through">
                {formatINR(product.mrp)}
              </span>
            ) : null}
            {savings > 0 ? (
              <span className="mb-1 rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-brand-700 ring-1 ring-inset ring-brand-200">
                You save {formatINR(savings)}
              </span>
            ) : null}
          </div>

          <p className="mt-4 text-sm leading-6 text-ink-600">{product.description}</p>

          <div className="mt-5 rounded-3xl border border-ink-100 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink-400">
                  Pack size
                </p>
                <p className="mt-0.5 text-sm font-extrabold text-ink-900">{product.unit}</p>
              </div>
              <QtyStepper
                qty={qty}
                disabled={soldOut || qty >= maxQty}
                onIncrement={() => setQty((value) => Math.min(maxQty, value + 1))}
                onDecrement={() => setQty((value) => Math.max(1, value - 1))}
                label={product.name}
              />
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <Button
                onClick={handleAdd}
                disabled={soldOut}
                className="flex-1"
                size="lg"
              >
                <ShoppingBag className="h-4 w-4" />
                {soldOut ? "Out of stock" : `Add ${qty} to cart · ${formatINR(product.price * qty)}`}
              </Button>
              <Button as={Link} to="/cart" variant="outline" size="lg" className="sm:w-auto">
                View cart
              </Button>
            </div>

            <p
              className={`mt-3 text-center text-[11px] font-bold ${
                soldOut
                  ? "text-rose-600"
                  : product.stock <= 10
                    ? "text-rose-500"
                    : "text-brand-700"
              }`}
            >
              {soldOut
                ? "Sold out for today — check back tomorrow morning."
                : product.stock <= 10
                  ? `Only ${product.stock} packs left — order soon!`
                  : "In stock and ready to dispatch"}
            </p>
          </div>

          <form
            onSubmit={checkPincode}
            className="mt-3 rounded-3xl border border-ink-100 bg-gradient-to-br from-brand-50/70 to-white p-4 shadow-sm"
          >
            <p className="flex items-center gap-1.5 text-xs font-extrabold text-ink-900">
              <MapPin className="h-3.5 w-3.5 text-brand-700" /> Check delivery to your PIN code
            </p>
            <div className="mt-2.5 flex gap-2">
              <input
                value={pincode}
                onChange={(event) => {
                  setPincode(event.target.value.replace(/\D/g, "").slice(0, 6));
                  setPincodeMessage("");
                  setPincodeError("");
                }}
                inputMode="numeric"
                placeholder="e.g. 110001"
                aria-label="PIN code"
                className="field h-10 flex-1 bg-white py-0 text-xs"
              />
              <Button type="submit" size="sm" variant="dark" className="shrink-0">
                Check
              </Button>
            </div>
            {pincodeError ? (
              <p className="mt-2 text-[11px] font-semibold text-rose-600">{pincodeError}</p>
            ) : pincodeMessage ? (
              <p className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-brand-700">
                <BadgeCheck className="h-3.5 w-3.5" /> {pincodeMessage}
              </p>
            ) : (
              <p className="mt-2 text-[10px] text-ink-400">
                Enter your PIN code to see the fastest delivery slot.
              </p>
            )}
          </form>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <div className="rounded-2xl border border-ink-100 bg-white p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-extrabold text-ink-900">
                <PackageCheck className="h-3.5 w-3.5 text-brand-700" /> Origin
              </p>
              <p className="mt-1 text-[11px] leading-5 text-ink-500">
                Sourced from {product.origin || "trusted Indian farms"} and checked for
                freshness on arrival.
              </p>
            </div>
            <div className="rounded-2xl border border-ink-100 bg-white p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-extrabold text-ink-900">
                <Leaf className="h-3.5 w-3.5 text-brand-700" /> Storage tip
              </p>
              <p className="mt-1 text-[11px] leading-5 text-ink-500">
                Keep in a cool, dry place. Refrigerate leafy greens in a breathable bag.
              </p>
            </div>
          </div>

          <Link
            to={`/products?category=${product.category}`}
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-700 hover:text-brand-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to {CATEGORY_LABELS[product.category] || "vegetables"}
          </Link>
        </div>
      </div>

      <section className="mt-12 sm:mt-16">
        <SectionHeading
          eyebrow="Complete the basket"
          title="You might also like"
          description="More fresh picks from the same aisle."
        />
        {relatedLoading ? (
          <ProductGridSkeleton count={4} />
        ) : related.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-ink-200 px-4 py-8 text-center text-sm text-ink-400">
            No related picks right now — explore the full shop instead.
          </p>
        )}
      </section>
    </div>
  );
}
