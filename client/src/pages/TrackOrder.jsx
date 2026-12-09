import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Clock3,
  MapPin,
  PackageSearch,
  ReceiptText,
  Truck,
} from "lucide-react";
import Button from "../components/ui/Button";

export default function TrackOrder() {
  const navigate = useNavigate();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const lastOrder = localStorage.getItem("vkmart_last_order");

  const submit = (event) => {
    event.preventDefault();
    const orderNumber = value.trim().toUpperCase();
    if (!orderNumber) {
      setError("Please enter your order number.");
      return;
    }
    if (orderNumber.length < 6) {
      setError("That doesn't look like a VK MART order number.");
      return;
    }
    navigate(`/order/${encodeURIComponent(orderNumber)}`);
  };

  return (
    <div className="container-px py-8 sm:py-12">
      <div className="mx-auto max-w-2xl">
        <div className="relative overflow-hidden rounded-[2.25rem] border border-brand-200 bg-gradient-to-br from-brand-50 via-white to-cream-50 p-6 text-center shadow-soft sm:rounded-[2.75rem] sm:p-10">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-200/50 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-44 w-44 rounded-full bg-sun-300/25 blur-3xl" />

          <div className="relative">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-600 text-white shadow-lift">
              <Truck className="h-7 w-7" />
            </span>
            <p className="mt-4 text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-700">
              Where's my basket?
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
              Track your order
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-500">
              Enter the order number from your confirmation page or email to see
              exactly where your vegetables are.
            </p>

            <form onSubmit={submit} className="mx-auto mt-6 flex max-w-md flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <ReceiptText className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  value={value}
                  onChange={(event) => {
                    setValue(event.target.value.toUpperCase());
                    setError("");
                  }}
                  placeholder="e.g. VK2612061234"
                  aria-label="Order number"
                  className="field h-12 pl-10 font-bold tracking-wide"
                />
              </div>
              <Button type="submit" size="lg" className="shrink-0">
                Track order <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
            {error ? (
              <p className="mt-2 text-xs font-semibold text-rose-600">{error}</p>
            ) : null}

            {lastOrder ? (
              <Link
                to={`/order/${lastOrder}`}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-white px-3 py-1.5 text-[10px] font-bold text-brand-800 shadow-sm transition hover:bg-brand-50"
              >
                <Clock3 className="h-3 w-3" /> Last order: {lastOrder}
                <ArrowRight className="h-3 w-3" />
              </Link>
            ) : null}
          </div>
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
          {[
            {
              icon: PackageSearch,
              title: "Order number",
              text: "Starts with VK, e.g. VK2612061234.",
            },
            {
              icon: Clock3,
              title: "Live status",
              text: "Confirming, packed, on the way, delivered.",
            },
            {
              icon: MapPin,
              title: "Need help?",
              text: "Call 1800 123 4567, 7 am – 11 pm.",
            },
          ].map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="rounded-2xl border border-ink-100 bg-white p-4 shadow-sm"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-brand-700">
                <Icon className="h-4 w-4" />
              </span>
              <p className="mt-2 text-xs font-extrabold text-ink-900">{title}</p>
              <p className="mt-0.5 text-[10px] leading-4 text-ink-400">{text}</p>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-ink-400">
          Looking for something fresh?{" "}
          <Link to="/products" className="font-extrabold text-brand-700 hover:text-brand-900">
            Back to the shop
          </Link>
        </p>
      </div>
    </div>
  );
}
