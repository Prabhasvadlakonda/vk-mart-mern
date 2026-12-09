import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Banknote,
  Check,
  ChevronRight,
  ClipboardList,
  Clock3,
  CreditCard,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Search,
  Smartphone,
  Truck,
  User,
  X,
  XCircle,
} from "lucide-react";
import { api, getErrorMessage } from "../../lib/api";
import { formatDateTime, formatINR, paymentMeta, statusMeta } from "../../lib/format";
import { cn } from "../../lib/cn";
import { useToast } from "../../context/ToastContext";
import ProductImage from "../../components/ProductImage";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";
import Modal from "../../components/ui/Modal";

const STATUS_TABS = [
  { value: "all", label: "All orders" },
  { value: "confirmed", label: "Confirmed" },
  { value: "packed", label: "Packed" },
  { value: "out_for_delivery", label: "On the way" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const NEXT_STATUS = {
  confirmed: "packed",
  packed: "out_for_delivery",
  out_for_delivery: "delivered",
};

const NEXT_LABEL = {
  confirmed: "Mark packed",
  packed: "Mark out for delivery",
  out_for_delivery: "Mark delivered",
};

const PAYMENT_ICONS = { cod: Banknote, upi: Smartphone, card: CreditCard };

function StatusPill({ status }) {
  const meta = statusMeta[status] || statusMeta.confirmed;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide ring-1 ring-inset",
        meta.className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
      {meta.label}
    </span>
  );
}

export default function AdminOrders() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [refresh, setRefresh] = useState(0);

  const [active, setActive] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = { limit: 100 };
      if (query) params.search = query;
      if (status !== "all") params.status = status;
      const { data: response } = await api.get("/admin/orders", { params });
      setOrders(response.orders || []);
      setTotal(response.total || 0);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load orders."));
    } finally {
      setLoading(false);
    }
  }, [query, status, refresh]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!active) {
      setDetail(null);
      return;
    }
    let mounted = true;
    setDetailLoading(true);
    api
      .get(`/admin/orders/${active._id}`)
      .then(({ data }) => {
        if (mounted) setDetail(data.order);
      })
      .catch((err) => {
        if (mounted) toast.error(getErrorMessage(err, "Could not load order details."));
      })
      .finally(() => {
        if (mounted) setDetailLoading(false);
      });
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?._id]);

  const setStatusFor = async (order, nextStatus) => {
    setUpdating(true);
    try {
      const { data } = await api.patch(`/admin/orders/${order._id}/status`, {
        status: nextStatus,
      });
      toast.success(data.message || "Order updated.");
      setDetail((current) => (current?._id === order._id ? data.order : current));
      setActive((current) => (current?._id === order._id ? data.order : current));
      setRefresh((value) => value + 1);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update this order."));
    } finally {
      setUpdating(false);
    }
  };

  const summary = useMemo(() => {
    const counts = { pending: 0, delivered: 0, cancelled: 0 };
    orders.forEach((order) => {
      if (order.status === "delivered") counts.delivered += 1;
      else if (order.status === "cancelled") counts.cancelled += 1;
      else counts.pending += 1;
    });
    return counts;
  }, [orders]);

  const current = detail || active;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-600">
            Fulfilment
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
            Orders
          </h1>
          <p className="mt-1 text-xs font-medium text-ink-500 sm:text-sm">
            {total} orders · {summary.pending} in progress · {summary.delivered} delivered
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setRefresh((value) => value + 1)}
          loading={loading}
        >
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      <div className="rounded-3xl border border-ink-100 bg-white p-4 shadow-sm">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by order number, name, phone or email…"
            aria-label="Search orders"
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
            <div key={index} className="skeleton h-20 rounded-2xl" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          emoji="📦"
          title="No orders here"
          description="When customers check out, their orders will appear in this list for you to fulfil."
          action={
            <Button as="a" href="/" variant="outline">
              Visit storefront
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
                  <th className="px-5 py-3">Order</th>
                  <th className="px-3 py-3">Customer</th>
                  <th className="px-3 py-3">Items</th>
                  <th className="px-3 py-3">Total</th>
                  <th className="px-3 py-3">Payment</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {orders.map((order) => {
                  const PaymentIcon = PAYMENT_ICONS[order.paymentMethod] || CreditCard;
                  return (
                    <tr
                      key={order._id}
                      onClick={() => setActive(order)}
                      className="cursor-pointer transition hover:bg-ink-50/50"
                    >
                      <td className="px-5 py-3">
                        <p className="text-xs font-extrabold text-ink-900">
                          {order.orderNumber}
                        </p>
                        <p className="text-[10px] text-ink-400">
                          {formatDateTime(order.createdAt)}
                        </p>
                      </td>
                      <td className="px-3 py-3">
                        <p className="text-xs font-bold text-ink-800">
                          {order.customer.name}
                        </p>
                        <p className="text-[10px] text-ink-400">{order.customer.phone}</p>
                      </td>
                      <td className="px-3 py-3 text-[11px] font-semibold text-ink-600">
                        {order.items.reduce((sum, item) => sum + item.qty, 0)} items
                      </td>
                      <td className="px-3 py-3 text-xs font-extrabold text-ink-900">
                        {formatINR(order.pricing.total)}
                      </td>
                      <td className="px-3 py-3">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-ink-500">
                          <PaymentIcon className="h-3 w-3" />
                          {paymentMeta[order.paymentMethod]?.short}
                          <span
                            className={cn(
                              "ml-1 rounded-full px-1.5 py-0.5 text-[8px] font-extrabold uppercase",
                              order.paymentStatus === "paid"
                                ? "bg-brand-50 text-brand-700"
                                : order.paymentStatus === "refunded"
                                  ? "bg-sky-50 text-sky-700"
                                  : "bg-amber-50 text-amber-700"
                            )}
                          >
                            {order.paymentStatus}
                          </span>
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <StatusPill status={order.status} />
                      </td>
                      <td className="px-5 py-3 text-right">
                        <ChevronRight className="ml-auto h-4 w-4 text-ink-300" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-2.5 lg:hidden">
            {orders.map((order) => (
              <button
                key={order._id}
                type="button"
                onClick={() => setActive(order)}
                className="w-full rounded-2xl border border-ink-100 bg-white p-3.5 text-left shadow-sm transition active:scale-[0.99]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-extrabold text-ink-900">
                      {order.orderNumber}
                    </p>
                    <p className="text-[10px] text-ink-400">
                      {formatDateTime(order.createdAt)}
                    </p>
                  </div>
                  <StatusPill status={order.status} />
                </div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-ink-800">
                      {order.customer.name}
                    </p>
                    <p className="text-[10px] text-ink-400">
                      {order.items.reduce((sum, item) => sum + item.qty, 0)} items ·{" "}
                      {paymentMeta[order.paymentMethod]?.short}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-extrabold text-ink-900">
                      {formatINR(order.pricing.total)}
                    </span>
                    <ChevronRight className="h-4 w-4 text-ink-300" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      {/* Order detail */}
      <Modal
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title={current ? `Order ${current.orderNumber}` : "Order details"}
        description={current ? formatDateTime(current.createdAt) : undefined}
        size="lg"
        footer={
          current ? (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-[10px] font-semibold text-ink-400">
                <Clock3 className="h-3 w-3" />
                {current.statusHistory?.length || 0} status updates
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {current.status !== "cancelled" && current.status !== "delivered" ? (
                  <Button
                    variant="danger-soft"
                    size="sm"
                    onClick={() => setStatusFor(current, "cancelled")}
                    disabled={updating}
                  >
                    <XCircle className="h-3.5 w-3.5" /> Cancel order
                  </Button>
                ) : null}
                {current.status === "cancelled" ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setStatusFor(current, "confirmed")}
                    disabled={updating}
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Reopen order
                  </Button>
                ) : null}
                {NEXT_STATUS[current.status] ? (
                  <Button
                    size="sm"
                    loading={updating}
                    onClick={() => setStatusFor(current, NEXT_STATUS[current.status])}
                  >
                    {current.status === "out_for_delivery" ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Truck className="h-3.5 w-3.5" />
                    )}
                    {NEXT_LABEL[current.status]}
                  </Button>
                ) : null}
              </div>
            </div>
          ) : null
        }
      >
        {detailLoading && !detail ? (
          <div className="space-y-3">
            <div className="skeleton h-20 rounded-2xl" />
            <div className="skeleton h-32 rounded-2xl" />
            <div className="skeleton h-24 rounded-2xl" />
          </div>
        ) : current ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill status={current.status} />
              <span className="inline-flex items-center gap-1 rounded-full bg-ink-50 px-2 py-0.5 text-[10px] font-bold capitalize text-ink-500">
                payment: {current.paymentStatus}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-ink-50 px-2 py-0.5 text-[10px] font-bold text-ink-500">
                {paymentMeta[current.paymentMethod]?.label}
              </span>
            </div>

            {/* Customer & address */}
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="rounded-2xl border border-ink-100 p-3.5">
                <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink-400">
                  <User className="h-3 w-3" /> Customer
                </p>
                <p className="mt-1.5 text-xs font-extrabold text-ink-900">
                  {current.customer.name}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink-500">
                  <Phone className="h-3 w-3" /> {current.customer.phone}
                </p>
                {current.customer.email ? (
                  <p className="truncate text-[11px] text-ink-400">{current.customer.email}</p>
                ) : null}
              </div>

              <div className="rounded-2xl border border-ink-100 p-3.5">
                <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink-400">
                  <MapPin className="h-3 w-3" /> Deliver to
                </p>
                <p className="mt-1.5 text-[11px] leading-5 text-ink-600">
                  {current.address.line1}
                  {current.address.line2 ? `, ${current.address.line2}` : ""}
                  <br />
                  {current.address.landmark ? `${current.address.landmark}, ` : ""}
                  {current.address.city}, {current.address.state} — {current.address.pincode}
                </p>
              </div>
            </div>

            {current.deliveryNotes ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-3.5">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-amber-700">
                  Delivery note
                </p>
                <p className="mt-1 text-[11px] leading-5 text-amber-900">
                  {current.deliveryNotes}
                </p>
              </div>
            ) : null}

            {/* Items */}
            <div className="rounded-2xl border border-ink-100">
              <div className="flex items-center justify-between border-b border-ink-100 px-3.5 py-2.5">
                <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink-400">
                  <Package className="h-3 w-3" /> Items
                </p>
                <span className="text-[10px] font-bold text-ink-400">
                  {current.items.reduce((sum, item) => sum + item.qty, 0)} units
                </span>
              </div>
              <div className="max-h-56 divide-y divide-ink-100 overflow-y-auto">
                {current.items.map((item, index) => (
                  <div key={`${item.slug}-${index}`} className="flex items-center gap-2.5 px-3.5 py-2.5">
                    <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-ink-100">
                      <ProductImage product={item} className="h-full w-full" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-extrabold text-ink-900">
                        {item.name}
                      </p>
                      <p className="text-[10px] text-ink-400">
                        {item.unit} × {item.qty} · {formatINR(item.price)} each
                      </p>
                    </div>
                    <span className="text-[11px] font-extrabold text-ink-900">
                      {formatINR(item.price * item.qty)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bill */}
            <div className="rounded-2xl bg-ink-50/70 p-3.5 text-[11px]">
              <div className="flex justify-between py-0.5">
                <span className="text-ink-500">Item total</span>
                <span className="font-bold text-ink-800">
                  {formatINR(current.pricing.subtotal)}
                </span>
              </div>
              {current.pricing.productDiscount > 0 ? (
                <div className="flex justify-between py-0.5">
                  <span className="text-ink-500">Product discount</span>
                  <span className="font-bold text-brand-700">
                    − {formatINR(current.pricing.productDiscount)}
                  </span>
                </div>
              ) : null}
              {current.pricing.couponDiscount > 0 ? (
                <div className="flex justify-between py-0.5">
                  <span className="text-ink-500">
                    Coupon {current.pricing.couponCode ? `(${current.pricing.couponCode})` : ""}
                  </span>
                  <span className="font-bold text-brand-700">
                    − {formatINR(current.pricing.couponDiscount)}
                  </span>
                </div>
              ) : null}
              <div className="flex justify-between py-0.5">
                <span className="text-ink-500">Delivery</span>
                <span className="font-bold text-ink-800">
                  {current.pricing.deliveryFee === 0
                    ? "FREE"
                    : formatINR(current.pricing.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between py-0.5">
                <span className="text-ink-500">Handling</span>
                <span className="font-bold text-ink-800">
                  {formatINR(current.pricing.handlingFee)}
                </span>
              </div>
              <div className="mt-1.5 flex justify-between border-t border-dashed border-ink-200 pt-2">
                <span className="text-xs font-extrabold text-ink-900">Total</span>
                <span className="text-sm font-extrabold text-ink-900">
                  {formatINR(current.pricing.total)}
                </span>
              </div>
            </div>

            {/* Timeline */}
            {current.statusHistory?.length ? (
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink-400">
                  Timeline
                </p>
                <div className="mt-2 space-y-1.5">
                  {[...current.statusHistory].reverse().map((entry, index) => (
                    <div key={`${entry.status}-${index}`} className="flex items-center gap-2">
                      <span className={cn("h-1.5 w-1.5 rounded-full", statusMeta[entry.status]?.dot)} />
                      <span className="text-[11px] font-bold capitalize text-ink-700">
                        {(statusMeta[entry.status]?.label || entry.status).toLowerCase()}
                      </span>
                      <span className="ml-auto text-[10px] text-ink-400">
                        {formatDateTime(entry.at)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
