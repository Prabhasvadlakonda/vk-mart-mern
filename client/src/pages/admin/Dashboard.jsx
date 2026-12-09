import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BadgeIndianRupee,
  Boxes,
  CalendarDays,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  Clock3,
  PackageCheck,
  ShoppingBasket,
  TrendingUp,
  Users,
} from "lucide-react";
import { api, getErrorMessage } from "../../lib/api";
import { formatINR, formatNumber, statusMeta, timeAgo } from "../../lib/format";
import { cn } from "../../lib/cn";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import ProductImage from "../../components/ProductImage";
import { PageSpinner } from "../../components/ui/Skeleton";

function StatCard({ icon: Icon, label, value, hint, tone = "green", to }) {
  const tones = {
    green: "bg-brand-50 text-brand-700",
    amber: "bg-amber-50 text-amber-600",
    sky: "bg-sky-50 text-sky-600",
    violet: "bg-violet-50 text-violet-600",
    rose: "bg-rose-50 text-rose-600",
  };
  const inner = (
    <div className="flex h-full flex-col rounded-3xl border border-ink-100 bg-white p-4 shadow-sm transition hover:border-brand-200 hover:shadow-card sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <span className={cn("grid h-10 w-10 place-items-center rounded-2xl", tones[tone])}>
          <Icon className="h-5 w-5" />
        </span>
        {to ? (
          <ArrowUpRight className="h-4 w-4 text-ink-300 transition group-hover:text-brand-600" />
        ) : null}
      </div>
      <p className="mt-4 text-2xl font-extrabold tracking-tight text-ink-900">{value}</p>
      <p className="mt-0.5 text-xs font-extrabold text-ink-600">{label}</p>
      {hint ? <p className="mt-1 text-[10px] font-medium text-ink-400">{hint}</p> : null}
    </div>
  );
  return to ? (
    <Link to={to} className="group">
      {inner}
    </Link>
  ) : (
    inner
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/admin/stats");
      setStats(data);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load dashboard stats."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const maxRevenue = useMemo(
    () => Math.max(1, ...(stats?.salesByDay || []).map((day) => day.revenue)),
    [stats]
  );

  if (loading) {
    return <PageSpinner label="Warming up the dashboard…" />;
  }

  if (error || !stats) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-rose-50 px-6 py-10 text-center">
        <p className="text-sm font-semibold text-rose-700">{error || "No stats available."}</p>
        <Button variant="outline" size="sm" className="mt-4" onClick={load}>
          Try again
        </Button>
      </div>
    );
  }

  const weekRevenue = stats.salesByDay.reduce((sum, day) => sum + day.revenue, 0);
  const weekOrders = stats.salesByDay.reduce((sum, day) => sum + day.orders, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-600">
            Overview
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
            Good to see you 👋
          </h1>
          <p className="mt-1 text-xs font-medium text-ink-500 sm:text-sm">
            Here's how the store is doing right now.
          </p>
        </div>
        <div className="flex gap-2">
          <Button as={Link} to="/admin/products" variant="outline" size="sm">
            <Boxes className="h-4 w-4" /> Manage products
          </Button>
          <Button as={Link} to="/admin/orders" size="sm">
            <ClipboardList className="h-4 w-4" /> View orders
          </Button>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
        <StatCard
          icon={BadgeIndianRupee}
          label="Total revenue"
          value={formatINR(stats.revenue)}
          hint={`Avg. order ${formatINR(Math.round(stats.avgOrderValue || 0))}`}
          tone="green"
        />
        <StatCard
          icon={ShoppingBasket}
          label="Orders"
          value={formatNumber(stats.totalOrders)}
          hint={`${stats.ordersToday} placed today`}
          tone="sky"
          to="/admin/orders"
        />
        <StatCard
          icon={PackageCheck}
          label="Delivered"
          value={formatNumber(stats.deliveredOrders)}
          hint={`${stats.pendingOrders} in progress`}
          tone="violet"
        />
        <StatCard
          icon={Users}
          label="Customers"
          value={formatNumber(stats.totalCustomers)}
          hint={`${formatNumber(stats.totalProducts)} live products`}
          tone="amber"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        {/* Sales chart */}
        <section className="rounded-3xl border border-ink-100 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-50 text-brand-700">
                  <TrendingUp className="h-4 w-4" />
                </span>
                <h2 className="text-sm font-extrabold text-ink-900">Last 7 days</h2>
              </div>
              <p className="mt-2 text-2xl font-extrabold tracking-tight text-ink-900">
                {formatINR(weekRevenue)}
              </p>
              <p className="text-[10px] font-medium text-ink-400">
                {weekOrders} orders this week
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-extrabold text-brand-700">
              <CalendarDays className="h-3 w-3" /> Weekly
            </span>
          </div>

          <div className="mt-6 flex h-44 gap-2 sm:gap-3">
            {stats.salesByDay.map((day) => {
              const height = Math.max(4, Math.round((day.revenue / maxRevenue) * 100));
              return (
                <div key={day.date} className="group flex flex-1 flex-col items-center gap-2">
                  <div className="relative flex w-full flex-1 items-end">
                    <div
                      className="relative w-full rounded-t-xl bg-gradient-to-t from-brand-600 to-brand-400 transition-all duration-500 group-hover:from-brand-700 group-hover:to-brand-500"
                      style={{ height: `${height}%` }}
                    >
                      <span className="absolute -top-8 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink-900 px-2 py-1 text-[9px] font-bold text-white group-hover:block">
                        {formatINR(day.revenue)}
                      </span>
                    </div>
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-wide text-ink-400">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Status breakdown */}
        <section className="rounded-3xl border border-ink-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-sky-50 text-sky-600">
              <Clock3 className="h-4 w-4" />
            </span>
            <h2 className="text-sm font-extrabold text-ink-900">Order pipeline</h2>
          </div>
          <div className="mt-4 space-y-3">
            {stats.statusBreakdown.map((row) => {
              const meta = statusMeta[row.status] || statusMeta.confirmed;
              const share = stats.totalOrders
                ? Math.round((row.count / stats.totalOrders) * 100)
                : 0;
              return (
                <div key={row.status}>
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="flex items-center gap-1.5 text-ink-600">
                      <span className={cn("h-2 w-2 rounded-full", meta.dot)} />
                      {meta.label}
                    </span>
                    <span className="text-ink-900">{row.count}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink-100">
                    <div
                      className={cn("h-full rounded-full", meta.dot)}
                      style={{ width: `${share}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 rounded-2xl bg-gradient-to-br from-brand-50 to-cream-50 p-3.5">
            <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-brand-700">
              <CircleDollarSign className="h-3.5 w-3.5" /> Cash on delivery
            </p>
            <p className="mt-1 text-[11px] leading-5 text-ink-500">
              Mark orders delivered to collect COD and settle payments automatically.
            </p>
            <Link
              to="/admin/orders"
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-extrabold text-brand-700"
            >
              Go to orders <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        {/* Recent orders */}
        <section className="rounded-3xl border border-ink-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-ink-900">Recent orders</h2>
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1 text-[11px] font-extrabold text-brand-700"
            >
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {stats.recentOrders.length ? (
            <div className="mt-4 divide-y divide-ink-100">
              {stats.recentOrders.map((order) => {
                const meta = statusMeta[order.status] || statusMeta.confirmed;
                return (
                  <Link
                    key={order._id}
                    to="/admin/orders"
                    className="flex items-center gap-3 py-3 transition hover:bg-ink-50/60"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 text-[11px] font-extrabold text-brand-700">
                      {order.customer.name
                        .split(" ")
                        .map((part) => part[0])
                        .slice(0, 2)
                        .join("")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-extrabold text-ink-900">
                        {order.customer.name}
                        <span className="ml-1.5 text-[10px] font-semibold text-ink-400">
                          {order.orderNumber}
                        </span>
                      </p>
                      <p className="text-[10px] text-ink-400">
                        {order.items.reduce((sum, item) => sum + item.qty, 0)} items ·{" "}
                        {timeAgo(order.createdAt)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-extrabold text-ink-900">
                        {formatINR(order.pricing.total)}
                      </p>
                      <span
                        className={cn(
                          "mt-0.5 inline-flex rounded-full px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-wide ring-1 ring-inset",
                          meta.className
                        )}
                      >
                        {meta.label}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="mt-6 rounded-2xl border border-dashed border-ink-200 px-4 py-8 text-center text-xs text-ink-400">
              No orders yet. Once customers check out, they'll show up here.
            </p>
          )}
        </section>

        <div className="space-y-4">
          {/* Low stock */}
          <section className="rounded-3xl border border-ink-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-ink-900">
                <AlertTriangle className="h-4 w-4 text-amber-500" /> Low stock
              </h2>
              <Link
                to="/admin/products"
                className="text-[11px] font-extrabold text-brand-700"
              >
                Restock
              </Link>
            </div>
            {stats.lowStock.length ? (
              <div className="mt-3 space-y-2.5">
                {stats.lowStock.map((product) => (
                  <div key={product._id} className="flex items-center gap-2.5">
                    <div className="h-9 w-9 shrink-0 overflow-hidden rounded-xl border border-ink-100">
                      <ProductImage product={product} className="h-full w-full" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-extrabold text-ink-900">
                        {product.name}
                      </p>
                      <p className="text-[10px] text-ink-400">{product.unit}</p>
                    </div>
                    <Badge tone={product.stock === 0 ? "rose" : "amber"}>
                      {product.stock === 0 ? "Out" : `${product.stock} left`}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-2xl border border-dashed border-brand-200 bg-brand-50/50 px-4 py-6 text-center text-[11px] font-semibold text-brand-700">
                Everything is well stocked 🎉
              </p>
            )}
          </section>

          {/* Top products */}
          <section className="rounded-3xl border border-ink-100 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-extrabold text-ink-900">Top sellers</h2>
            {stats.topProducts.length ? (
              <div className="mt-3 space-y-2.5">
                {stats.topProducts.map((product, index) => (
                  <div key={`${product._id}-${index}`} className="flex items-center gap-2.5">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink-50 text-[10px] font-extrabold text-ink-500">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-extrabold text-ink-900">
                        {product.name}
                      </p>
                      <p className="text-[10px] text-ink-400">{product.units} units sold</p>
                    </div>
                    <span className="text-[11px] font-extrabold text-brand-700">
                      {formatINR(product.revenue)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-center text-[11px] text-ink-400">
                Sales data appears after the first orders.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
