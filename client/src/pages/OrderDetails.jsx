import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  CreditCard,
  Home as HomeIcon,
  MapPin,
  Package,
  Phone,
  ReceiptText,
  ShoppingBag,
  Truck,
  XCircle,
} from "lucide-react";
import { api, getErrorMessage } from "../lib/api";
import { formatDateTime, formatINR, paymentMeta, statusMeta } from "../lib/format";
import { useToast } from "../context/ToastContext";
import ProductImage from "../components/ProductImage";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import { PageSpinner } from "../components/ui/Skeleton";

const FLOW = [
  {
    status: "confirmed",
    label: "Order confirmed",
    description: "We've received your order and started picking.",
    icon: CheckCircle2,
  },
  {
    status: "packed",
    label: "Packed with care",
    description: "Your vegetables are checked and packed.",
    icon: Package,
  },
  {
    status: "out_for_delivery",
    label: "Out for delivery",
    description: "Your delivery partner is on the way.",
    icon: Truck,
  },
  {
    status: "delivered",
    label: "Delivered",
    description: "Enjoy the fresh stuff!",
    icon: HomeIcon,
  },
];

export default function OrderDetails() {
  const { orderNumber } = useParams();
  const location = useLocation();
  const toast = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const justPlaced = Boolean(location.state?.justPlaced);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [orderNumber]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    api
      .get(`/orders/${orderNumber}`)
      .then(({ data }) => {
        if (active) setOrder(data.order);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, "We couldn't find that order."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderNumber]);

  const currentIndex = useMemo(() => {
    if (!order) return -1;
    return FLOW.findIndex((step) => step.status === order.status);
  }, [order]);

  const statusEntry = (status) =>
    order?.statusHistory?.find((entry) => entry.status === status);

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(order.orderNumber);
      toast.success("Order number copied to clipboard.");
    } catch {
      toast.info(`Order number: ${order.orderNumber}`);
    }
  };

  if (loading) {
    return (
      <div className="container-px py-8">
        <PageSpinner label="Fetching your order…" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container-px py-10">
        <EmptyState
          emoji="📦"
          title="Order not found"
          description={error || "Double-check the order number and try again."}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button as={Link} to="/track" variant="outline">
                Track another order
              </Button>
              <Button as={Link} to="/products">
                Shop vegetables
              </Button>
            </div>
          }
        />
      </div>
    );
  }

  const meta = statusMeta[order.status] || statusMeta.confirmed;
  const payment = paymentMeta[order.paymentMethod] || paymentMeta.cod;
  const cancelled = order.status === "cancelled";

  return (
    <div className="container-px py-5 sm:py-8">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-400">
        <Link to="/" className="hover:text-brand-700">
          Home
        </Link>
        <span>/</span>
        <span className="text-ink-700">Order {order.orderNumber}</span>
      </div>

      {/* Success banner */}
      <div className="relative mt-3 overflow-hidden rounded-[2rem] border border-brand-200 bg-gradient-to-br from-brand-50 via-white to-cream-50 p-5 shadow-soft sm:rounded-[2.5rem] sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-200/50 blur-3xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="grid h-14 w-14 shrink-0 animate-pop place-items-center rounded-full bg-brand-600 text-white shadow-lift sm:h-16 sm:w-16">
              {cancelled ? (
                <XCircle className="h-7 w-7" />
              ) : (
                <Check className="h-8 w-8" strokeWidth={3} />
              )}
            </span>
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-700">
                {justPlaced
                  ? "Order placed successfully"
                  : cancelled
                    ? "Order cancelled"
                    : "Your order"}
              </p>
              <h1 className="mt-1 text-2xl font-extrabold leading-tight tracking-tight text-ink-900 sm:text-3xl">
                {justPlaced
                  ? "Your veggies are on the way!"
                  : cancelled
                    ? "This order was cancelled"
                    : "Freshness, in progress"}
              </h1>
              <p className="mt-1.5 text-xs leading-5 text-ink-500 sm:text-sm">
                {cancelled
                  ? "If you were charged, a refund will be processed automatically."
                  : justPlaced
                    ? `Arriving in about 10 minutes at ${order.address.city}. Keep your phone handy.`
                    : `Placed on ${formatDateTime(order.createdAt)} · ${payment.label}`}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[10px] font-extrabold text-ink-700 shadow-sm ring-1 ring-ink-100">
                  <ReceiptText className="h-3 w-3 text-brand-700" />
                  {order.orderNumber}
                  <button
                    type="button"
                    onClick={copyNumber}
                    aria-label="Copy order number"
                    className="ml-0.5 text-ink-400 hover:text-brand-700"
                  >
                    <Copy className="h-3 w-3" />
                  </button>
                </span>
                <Badge
                  tone={
                    order.status === "delivered"
                      ? "green"
                      : cancelled
                        ? "rose"
                        : "amber"
                  }
                  dot
                >
                  {meta.label}
                </Badge>
                {order.estimatedDelivery && !cancelled ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-ink-500">
                    <Clock3 className="h-3 w-3" />
                    {order.status === "delivered"
                      ? "Delivered"
                      : `ETA ${new Date(order.estimatedDelivery).toLocaleTimeString("en-IN", {
                          hour: "numeric",
                          minute: "2-digit",
                        })}`}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
          <Button as={Link} to="/products" variant="outline" className="shrink-0 bg-white/80">
            <ShoppingBag className="h-4 w-4" /> Shop again
          </Button>
        </div>
      </div>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          {/* Timeline */}
          <section className="rounded-4xl border border-ink-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-ink-900">Order status</h2>
              <Badge tone={cancelled ? "rose" : "green"}>{meta.label}</Badge>
            </div>

            {cancelled ? (
              <div className="mt-4 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
                <div>
                  <p className="text-xs font-extrabold text-rose-800">This order was cancelled.</p>
                  <p className="mt-0.5 text-[11px] leading-5 text-rose-600">
                    Any amount paid online will be refunded to the original payment method.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-5">
                {FLOW.map((step, index) => {
                  const Icon = step.icon;
                  const done =
                    order.status === "delivered" ? index <= currentIndex : index < currentIndex;
                  const active = index === currentIndex;
                  const entry = statusEntry(step.status);
                  return (
                    <div key={step.status} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <span
                          className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition ${
                            done || active
                              ? active
                                ? "bg-brand-600 text-white ring-4 ring-brand-100"
                                : "bg-brand-100 text-brand-700"
                              : "bg-ink-100 text-ink-400"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        {index < FLOW.length - 1 ? (
                          <span
                            className={`my-1 w-0.5 flex-1 rounded-full ${
                              index < currentIndex ? "bg-brand-400" : "bg-ink-200"
                            }`}
                          />
                        ) : null}
                      </div>
                      <div className={`pb-5 ${index === FLOW.length - 1 ? "pb-0" : ""}`}>
                        <p
                          className={`text-sm font-extrabold ${
                            done || active ? "text-ink-900" : "text-ink-400"
                          }`}
                        >
                          {step.label}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-5 text-ink-400">
                          {step.description}
                        </p>
                        {entry ? (
                          <p className="mt-0.5 text-[10px] font-semibold text-brand-700">
                            {new Date(entry.at).toLocaleString("en-IN", {
                              day: "numeric",
                              month: "short",
                              hour: "numeric",
                              minute: "2-digit",
                            })}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Items */}
          <section className="rounded-4xl border border-ink-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-ink-900">
                Items in this order
              </h2>
              <span className="text-[10px] font-bold text-ink-400">
                {order.items.reduce((sum, item) => sum + item.qty, 0)} items
              </span>
            </div>
            <div className="mt-4 divide-y divide-ink-100">
              {order.items.map((item) => (
                <div key={`${item.slug}-${item.qty}`} className="flex items-center gap-3 py-3">
                  <Link
                    to={`/product/${item.slug}`}
                    className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-ink-100"
                  >
                    <ProductImage product={item} className="h-full w-full" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/product/${item.slug}`}
                      className="line-clamp-1 text-xs font-extrabold text-ink-900 hover:text-brand-800"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-[10px] text-ink-400">
                      {item.unit} × {item.qty} · {formatINR(item.price)} each
                    </p>
                  </div>
                  <span className="text-xs font-extrabold text-ink-900">
                    {formatINR(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {order.deliveryNotes ? (
            <section className="rounded-4xl border border-amber-200 bg-amber-50/60 p-5">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-amber-700">
                Delivery instructions
              </p>
              <p className="mt-1 text-xs leading-5 text-amber-900">{order.deliveryNotes}</p>
            </section>
          ) : null}
        </div>

        <aside className="space-y-4">
          {/* Delivery details */}
          <section className="rounded-4xl border border-ink-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-brand-700">
                <MapPin className="h-4 w-4" />
              </span>
              <h2 className="text-sm font-extrabold text-ink-900">Delivery address</h2>
            </div>
            <div className="mt-3 space-y-1 text-xs leading-5 text-ink-600">
              <p className="font-extrabold text-ink-900">{order.customer.name}</p>
              <p>{order.address.line1}</p>
              {order.address.line2 ? <p>{order.address.line2}</p> : null}
              {order.address.landmark ? (
                <p className="text-ink-400">Landmark: {order.address.landmark}</p>
              ) : null}
              <p>
                {order.address.city}, {order.address.state} — {order.address.pincode}
              </p>
              <p className="flex items-center gap-1.5 pt-1 text-ink-500">
                <Phone className="h-3 w-3" /> {order.customer.phone}
              </p>
            </div>
          </section>

          {/* Bill */}
          <section className="rounded-4xl border border-ink-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-brand-700">
                <ReceiptText className="h-4 w-4" />
              </span>
              <h2 className="text-sm font-extrabold text-ink-900">Bill summary</h2>
            </div>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-ink-500">Item total</span>
                <span className="font-bold text-ink-800">{formatINR(order.pricing.subtotal)}</span>
              </div>
              {order.pricing.productDiscount > 0 ? (
                <div className="flex justify-between">
                  <span className="text-ink-500">Product discount</span>
                  <span className="font-bold text-brand-700">
                    − {formatINR(order.pricing.productDiscount)}
                  </span>
                </div>
              ) : null}
              {order.pricing.couponDiscount > 0 ? (
                <div className="flex justify-between">
                  <span className="text-ink-500">Coupon ({order.pricing.couponCode})</span>
                  <span className="font-bold text-brand-700">
                    − {formatINR(order.pricing.couponDiscount)}
                  </span>
                </div>
              ) : null}
              <div className="flex justify-between">
                <span className="text-ink-500">Delivery fee</span>
                <span className="font-bold text-ink-800">
                  {order.pricing.deliveryFee === 0
                    ? "FREE"
                    : formatINR(order.pricing.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500">Handling fee</span>
                <span className="font-bold text-ink-800">
                  {formatINR(order.pricing.handlingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-dashed border-ink-200 pt-3">
                <span className="text-sm font-extrabold text-ink-900">Total paid</span>
                <span className="text-base font-extrabold text-ink-900">
                  {formatINR(order.pricing.total)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-ink-50 px-3 py-2 text-[10px] font-semibold text-ink-600">
                <span className="flex items-center gap-1.5">
                  <CreditCard className="h-3.5 w-3.5" /> {payment.label}
                </span>
                <Badge
                  tone={
                    order.paymentStatus === "paid"
                      ? "green"
                      : order.paymentStatus === "refunded"
                        ? "sky"
                        : "amber"
                  }
                >
                  {order.paymentStatus}
                </Badge>
              </div>
            </div>
          </section>

          <div className="rounded-3xl border border-ink-100 bg-gradient-to-br from-brand-50 to-white p-5 text-center">
            <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-white text-brand-700 shadow-sm">
              <BadgeCheck className="h-5 w-5" />
            </span>
            <p className="mt-2 text-xs font-extrabold text-ink-900">Need help with this order?</p>
            <p className="mt-1 text-[10px] leading-4 text-ink-500">
              Our support team is available 7 am – 11 pm, every day.
            </p>
            <a
              href="tel:18001234567"
              className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-extrabold text-brand-700"
            >
              <Phone className="h-3 w-3" /> 1800 123 4567
            </a>
          </div>

          <Link
            to="/track"
            className="flex items-center justify-between rounded-2xl border border-ink-100 bg-white px-4 py-3 text-xs font-extrabold text-ink-700 shadow-sm transition hover:border-brand-200 hover:text-brand-800"
          >
            Track another order
            <ArrowRight className="h-4 w-4" />
          </Link>
        </aside>
      </div>
    </div>
  );
}
