import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Leaf,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { api } from "../lib/api";
import { formatINR } from "../lib/format";
import { COUPONS } from "../lib/pricing";
import { cn } from "../lib/cn";
import ProductImage from "../components/ProductImage";
import ProductCard from "../components/ProductCard";
import SectionHeading from "../components/SectionHeading";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import QtyStepper from "../components/ui/QtyStepper";

function PriceRow({ label, value, tone = "default", strike }) {
  return (
    <div className="flex items-center justify-between gap-3 text-xs">
      <span className="text-ink-500">{label}</span>
      <span className="flex items-center gap-1.5 font-bold text-ink-800">
        {strike ? (
          <span className="text-[10px] font-medium text-ink-400 line-through">{strike}</span>
        ) : null}
        <span
          className={cn(
            tone === "green" && "text-brand-700",
            tone === "muted" && "text-ink-400"
          )}
        >
          {value}
        </span>
      </span>
    </div>
  );
}

export default function Cart() {
  const {
    items,
    cartCount,
    bill,
    couponCode,
    increment,
    decrement,
    removeItem,
    clearCart,
    syncCart,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const toast = useToast();

  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [recommended, setRecommended] = useState([]);

  // Refresh prices and stock so an admin price change is reflected here.
  useEffect(() => {
    syncCart();
  }, [syncCart]);

  useEffect(() => {
    let active = true;
    api
      .get("/products", { params: { limit: 10, sort: "popular" } })
      .then(({ data }) => {
        if (active) setRecommended(data.products || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const suggestions = useMemo(
    () =>
      recommended
        .filter((product) => !items.some((item) => item._id === product._id))
        .slice(0, 5),
    [recommended, items]
  );

  const applyCouponCode = (event) => {
    event.preventDefault();
    setCouponError("");
    const result = applyCoupon(couponInput);
    if (!result.ok) {
      setCouponError(result.message);
      return;
    }
    toast.success(result.message);
    setCouponInput("");
  };

  const freeDeliveryProgress = Math.min(
    100,
    Math.round((bill.subtotal / 199) * 100)
  );

  if (items.length === 0) {
    return (
      <div className="container-px py-8 sm:py-12">
        <div className="mx-auto max-w-2xl">
          <EmptyState
            emoji="🧺"
            title="Your basket is empty"
            description="It's looking a little too green in here. Add some farm-fresh vegetables and we'll have them at your door in 10 minutes."
            action={
              <Button as={Link} to="/products">
                Shop fresh vegetables <ArrowRight className="h-4 w-4" />
              </Button>
            }
          />
        </div>

        {suggestions.length ? (
          <section className="mt-10">
            <SectionHeading
              eyebrow="Popular right now"
              title="Start with the essentials"
              description="The veggies everyone is adding to their baskets today."
            />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
              {suggestions.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    );
  }

  return (
    <div className="container-px py-6 sm:py-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-600">
            Almost there
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
            Your basket
          </h1>
          <p className="mt-1 text-xs font-medium text-ink-500 sm:text-sm">
            {cartCount} {cartCount === 1 ? "item" : "items"} · fresh picks, packed with care
          </p>
        </div>
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-700 hover:text-brand-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Continue shopping
        </Link>
      </div>

      <div className="mt-5 grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0">
          {/* Free delivery progress */}
          <div
            className={cn(
              "rounded-2xl border p-3.5 sm:p-4",
              bill.deliveryFee === 0
                ? "border-brand-200 bg-brand-50/70"
                : "border-amber-200 bg-amber-50/70"
            )}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  "grid h-9 w-9 shrink-0 place-items-center rounded-full",
                  bill.deliveryFee === 0
                    ? "bg-brand-600 text-white"
                    : "bg-amber-100 text-amber-700"
                )}
              >
                {bill.deliveryFee === 0 ? (
                  <Check className="h-4 w-4" strokeWidth={3} />
                ) : (
                  <Truck className="h-4 w-4" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold text-ink-900">
                  {bill.deliveryFee === 0
                    ? "Free delivery unlocked!"
                    : `Add ${formatINR(bill.amountForFreeDelivery)} more for free delivery`}
                </p>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/80">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      bill.deliveryFee === 0 ? "bg-brand-600" : "bg-amber-500"
                    )}
                    style={{ width: `${freeDeliveryProgress}%` }}
                  />
                </div>
              </div>
              <span className="hidden text-[10px] font-bold text-ink-500 sm:block">
                ₹199+
              </span>
            </div>
          </div>

          {/* Items */}
          <div className="mt-3 rounded-4xl border border-ink-100 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center justify-between border-b border-ink-100 pb-3">
              <h2 className="text-sm font-extrabold text-ink-900">
                Basket items ({cartCount})
              </h2>
              <button
                type="button"
                onClick={() => {
                  clearCart();
                  toast.info("Your basket has been cleared.");
                }}
                className="inline-flex items-center gap-1 text-[10px] font-bold text-ink-400 transition hover:text-rose-600"
              >
                <Trash2 className="h-3 w-3" /> Clear basket
              </button>
            </div>

            <div className="divide-y divide-ink-100">
              {items.map((item) => (
                <div key={item._id} className="flex gap-3 py-4 sm:gap-4">
                  <Link
                    to={`/product/${item.slug}`}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-ink-100 sm:h-24 sm:w-24"
                  >
                    <ProductImage product={item} className="h-full w-full" />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          to={`/product/${item.slug}`}
                          className="line-clamp-2 text-sm font-extrabold leading-5 text-ink-900 hover:text-brand-800"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-0.5 text-[11px] font-medium text-ink-400">
                          {item.unit} · {formatINR(item.price)} each
                        </p>
                        {item.stock <= 10 ? (
                          <p className="mt-1 text-[10px] font-bold text-rose-600">
                            Only {item.stock} left
                          </p>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          removeItem(item._id);
                          toast.info(`${item.name} removed from basket`);
                        }}
                        aria-label={`Remove ${item.name}`}
                        className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-ink-300 transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                      <QtyStepper
                        qty={item.qty}
                        size="sm"
                        disabled={item.qty >= item.stock}
                        onIncrement={() => increment(item._id)}
                        onDecrement={() => decrement(item._id)}
                        label={item.name}
                      />
                      <div className="text-right">
                        <p className="text-sm font-extrabold text-ink-900">
                          {formatINR(item.price * item.qty)}
                        </p>
                        {item.mrp > item.price ? (
                          <p className="text-[10px] font-medium text-ink-400 line-through">
                            {formatINR(item.mrp * item.qty)}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-ink-100 bg-white px-4 py-3 text-[10px] font-semibold text-ink-500">
            <span className="inline-flex items-center gap-1.5">
              <Leaf className="h-3.5 w-3.5 text-brand-600" /> Freshness checked
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 text-brand-600" /> 10-minute delivery
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-brand-600" /> Secure checkout
            </span>
          </div>
        </div>

        {/* Bill summary */}
        <aside className="lg:sticky lg:top-[164px]">
          <div className="overflow-hidden rounded-4xl border border-ink-100 bg-white shadow-card">
            <div className="border-b border-ink-100 bg-gradient-to-br from-brand-50 via-white to-cream-50 px-5 py-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-ink-900">Bill details</h2>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-brand-700 shadow-sm">
                  <ShoppingBag className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-ink-500">
                No hidden charges. Ever.
              </p>
            </div>

            <div className="space-y-2.5 px-5 py-4">
              <PriceRow
                label={`Item total (${cartCount} items)`}
                value={formatINR(bill.subtotal)}
              />
              {bill.productDiscount > 0 ? (
                <PriceRow
                  label="Product discount"
                  value={`− ${formatINR(bill.productDiscount)}`}
                  tone="green"
                />
              ) : null}
              {bill.couponDiscount > 0 ? (
                <PriceRow
                  label={`Coupon (${bill.couponCode})`}
                  value={`− ${formatINR(bill.couponDiscount)}`}
                  tone="green"
                />
              ) : null}
              <PriceRow
                label="Delivery fee"
                value={bill.deliveryFee === 0 ? "FREE" : formatINR(bill.deliveryFee)}
                strike={bill.deliveryFee === 0 ? "₹25" : undefined}
                tone={bill.deliveryFee === 0 ? "green" : "default"}
              />
              <PriceRow label="Handling fee" value={formatINR(bill.handlingFee)} />

              <div className="my-1 border-t border-dashed border-ink-200" />

              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold text-ink-900">To pay</span>
                <span className="text-lg font-extrabold tracking-tight text-ink-900">
                  {formatINR(bill.total)}
                </span>
              </div>

              {bill.savings > 0 ? (
                <div className="flex items-center gap-2 rounded-xl bg-brand-50 px-3 py-2 text-[11px] font-bold text-brand-800">
                  <Tag className="h-3.5 w-3.5" />
                  You're saving {formatINR(bill.savings)} on this order
                </div>
              ) : null}

              {bill.couponError ? (
                <p className="rounded-xl bg-rose-50 px-3 py-2 text-[11px] font-semibold text-rose-600">
                  {bill.couponError}
                </p>
              ) : null}
            </div>

            <div className="border-t border-ink-100 px-5 py-4">
              {couponCode ? (
                <div
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
                    bill.couponError
                      ? "border-amber-200 bg-amber-50"
                      : "border-brand-200 bg-brand-50"
                  }`}
                >
                  <span
                    className={`flex items-center gap-1.5 text-[11px] font-extrabold ${
                      bill.couponError ? "text-amber-800" : "text-brand-800"
                    }`}
                  >
                    <Tag className="h-3.5 w-3.5" /> {couponCode}{" "}
                    {bill.couponError ? "saved — not applied yet" : "applied"}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      removeCoupon();
                      toast.info("Coupon removed.");
                    }}
                    className="text-brand-700 hover:text-rose-600"
                    aria-label="Remove coupon"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <form onSubmit={applyCouponCode}>
                  <label className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink-400">
                    Have a coupon?
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={couponInput}
                      onChange={(event) => {
                        setCouponInput(event.target.value.toUpperCase());
                        setCouponError("");
                      }}
                      placeholder="Enter code"
                      className="field h-10 flex-1 py-0 text-xs font-bold uppercase"
                      aria-label="Coupon code"
                    />
                    <Button type="submit" size="sm" variant="dark" className="shrink-0">
                      Apply
                    </Button>
                  </div>
                  {couponError ? (
                    <p className="mt-1.5 text-[10px] font-semibold text-rose-600">
                      {couponError}
                    </p>
                  ) : (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {Object.values(COUPONS).map((coupon) => (
                        <button
                          key={coupon.code}
                          type="button"
                          onClick={() => setCouponInput(coupon.code)}
                          className="rounded-full border border-dashed border-ink-200 px-2 py-0.5 text-[9px] font-bold text-ink-500 transition hover:border-brand-300 hover:text-brand-700"
                          title={coupon.label}
                        >
                          {coupon.code}
                        </button>
                      ))}
                    </div>
                  )}
                </form>
              )}

              <Button
                as={Link}
                to="/checkout"
                size="lg"
                className="mt-4 w-full"
              >
                Proceed to checkout <ArrowRight className="h-4 w-4" />
              </Button>
              <p className="mt-2 text-center text-[10px] font-medium text-ink-400">
                Free delivery on orders ₹199+ · Easy replacement
              </p>
            </div>
          </div>
        </aside>
      </div>

      {suggestions.length ? (
        <section className="mt-12">
          <SectionHeading
            eyebrow="One last thing"
            title="You might need these too"
            description="Frequently added by shoppers with baskets like yours."
            action={
              <Link
                to="/products"
                className="inline-flex items-center gap-1.5 text-sm font-extrabold text-brand-700"
              >
                Shop all <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
            {suggestions.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
