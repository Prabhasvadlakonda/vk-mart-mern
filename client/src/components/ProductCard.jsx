import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { formatINR } from "../lib/format";
import { cn } from "../lib/cn";
import Badge from "./ui/Badge";
import QtyStepper from "./ui/QtyStepper";
import Rating from "./ui/Rating";
import ProductImage from "./ProductImage";

export default function ProductCard({ product, className, eager = false }) {
  const { addItem, increment, decrement, getQty } = useCart();
  const toast = useToast();

  const qty = getQty(product._id);
  const discount =
    product.discount ?? Math.round(((product.mrp - product.price) / product.mrp) * 100);
  const soldOut = Number(product.stock) <= 0;

  const handleAdd = () => {
    addItem(product);
    toast.success(`${product.name} added to your cart`);
  };

  return (
    <div
      className={cn(
        "group relative flex h-full flex-col rounded-4xl border border-ink-100 bg-white p-2.5 shadow-[0_2px_10px_-6px_rgba(20,45,27,0.12)] transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-card sm:p-3",
        className
      )}
    >
      <Link to={`/product/${product.slug}`} className="block">
        <ProductImage
          product={product}
          eager={eager}
          className="aspect-square rounded-3xl"
        />

        <div className="mt-3 px-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.09em] text-brand-700">
            {product.unit}
          </p>
          <h3 className="mt-0.5 line-clamp-2 min-h-[2.4rem] text-[13px] font-extrabold leading-5 text-ink-900 sm:text-sm">
            {product.name}
          </h3>
        </div>
      </Link>

      <div className="absolute left-4 top-4 flex flex-col items-start gap-1.5 sm:left-5 sm:top-5">
        {product.badge ? (
          <Badge
            tone={
              product.badge === "Organic"
                ? "lime"
                : product.badge === "Bestseller"
                  ? "amber"
                  : product.badge === "New"
                    ? "sky"
                    : "green"
            }
            className="shadow-sm"
          >
            {product.badge}
          </Badge>
        ) : null}
        {discount > 0 ? (
          <span className="rounded-full bg-ink-900/90 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-white shadow-sm backdrop-blur">
            {discount}% off
          </span>
        ) : null}
      </div>

      <Rating
        value={product.rating}
        className="absolute right-4 top-4 shadow-sm sm:right-5 sm:top-5"
      />

      <div className="mt-auto flex items-end justify-between gap-2 px-1 pb-1 pt-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-1.5">
            <span className="text-[15px] font-extrabold tracking-tight text-ink-900 sm:text-base">
              {formatINR(product.price)}
            </span>
            {product.mrp > product.price ? (
              <span className="text-[11px] font-medium text-ink-400 line-through">
                {formatINR(product.mrp)}
              </span>
            ) : null}
          </div>
          {!soldOut && product.stock <= 10 ? (
            <p className="mt-0.5 text-[10px] font-bold text-rose-600">
              Only {product.stock} left
            </p>
          ) : (
            <p className="mt-0.5 text-[10px] text-ink-400">In stock</p>
          )}
        </div>

        {soldOut ? (
          <span className="rounded-xl bg-ink-100 px-3 py-2 text-[10px] font-extrabold uppercase tracking-wide text-ink-400">
            Sold out
          </span>
        ) : qty > 0 ? (
          <QtyStepper
            qty={qty}
            size="sm"
            light
            disabled={qty >= product.stock}
            onIncrement={() => increment(product._id)}
            onDecrement={() => decrement(product._id)}
            label={product.name}
          />
        ) : (
          <button
            type="button"
            onClick={handleAdd}
            className="h-9 min-w-[66px] rounded-xl border border-brand-600 bg-brand-50 px-3 text-[11px] font-extrabold uppercase tracking-[0.08em] text-brand-700 transition hover:bg-brand-600 hover:text-white active:scale-95"
          >
            Add
          </button>
        )}
      </div>
    </div>
  );
}
