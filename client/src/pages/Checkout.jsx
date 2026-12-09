import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  CreditCard,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Tag,
  User,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { api, getErrorMessage } from "../lib/api";
import { formatINR } from "../lib/format";
import { INDIAN_STATES, PAYMENT_METHODS } from "../lib/constants";
import { cn } from "../lib/cn";
import ProductImage from "../components/ProductImage";
import Button from "../components/ui/Button";
import { Field, Input, Select, Textarea } from "../components/ui/Field";

const PAYMENT_ICONS = {
  cod: Banknote,
  upi: Smartphone,
  card: CreditCard,
};

const readSavedCustomer = () => {
  try {
    return JSON.parse(localStorage.getItem("vkmart_customer") || "{}");
  } catch {
    return {};
  }
};

export default function Checkout() {
  const { items, cartCount, bill, clearCart, syncCart } = useCart();
  const navigate = useNavigate();
  const toast = useToast();

  // Make sure the summary shown here matches the latest catalogue prices.
  useEffect(() => {
    syncCart();
  }, [syncCart]);

  const saved = readSavedCustomer();
  const [form, setForm] = useState({
    name: saved.name || "",
    phone: saved.phone || "",
    email: saved.email || "",
    line1: saved.line1 || "",
    line2: saved.line2 || "",
    landmark: saved.landmark || "",
    city: saved.city || "",
    state: saved.state || "",
    pincode: saved.pincode || localStorage.getItem("vkmart_pincode") || "",
    deliveryNotes: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (event) => {
    let value = event.target.value;
    if (field === "phone" || field === "pincode") {
      value = value.replace(/\D/g, "").slice(0, field === "phone" ? 10 : 6);
    }
    setForm((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = "Please enter your full name.";
    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
      next.phone = "Enter a valid 10-digit mobile number.";
    }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = "Enter a valid email address.";
    }
    if (form.line1.trim().length < 5) {
      next.line1 = "Enter your house number and street.";
    }
    if (!form.city.trim()) next.city = "Enter your city.";
    if (!form.state) next.state = "Select your state.";
    if (!/^[1-9]\d{5}$/.test(form.pincode.trim())) {
      next.pincode = "Enter a valid 6-digit PIN code.";
    }
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError("");
    const validation = validate();
    if (Object.keys(validation).length) {
      setErrors(validation);
      const first = document.querySelector("[data-invalid='true']");
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post("/orders", {
        customer: {
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
        },
        address: {
          line1: form.line1.trim(),
          line2: form.line2.trim(),
          landmark: form.landmark.trim(),
          city: form.city.trim(),
          state: form.state,
          pincode: form.pincode.trim(),
        },
        items: items.map((item) => ({ productId: item._id, qty: item.qty })),
        paymentMethod,
        // An expired / below-minimum coupon should never block the order.
        couponCode: bill.couponError ? "" : bill.couponCode,
        deliveryNotes: form.deliveryNotes.trim(),
      });

      localStorage.setItem(
        "vkmart_customer",
        JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          line1: form.line1.trim(),
          line2: form.line2.trim(),
          landmark: form.landmark.trim(),
          city: form.city.trim(),
          state: form.state,
          pincode: form.pincode.trim(),
        })
      );
      localStorage.setItem("vkmart_pincode", form.pincode.trim());
      localStorage.setItem("vkmart_last_order", data.order.orderNumber);

      clearCart();
      navigate(`/order/${data.order.orderNumber}`, {
        state: { justPlaced: true },
      });
    } catch (error) {
      const message = getErrorMessage(
        error,
        "We couldn't place your order. Please try again."
      );
      setServerError(message);
      toast.error(message);
      setSubmitting(false);
    }
  };

  if (!items.length) {
    return <Navigate to="/cart" replace />;
  }

  return (
    <div className="container-px py-5 sm:py-8">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-400">
        <Link to="/" className="hover:text-brand-700">
          Home
        </Link>
        <span>/</span>
        <Link to="/cart" className="hover:text-brand-700">
          Basket
        </Link>
        <span>/</span>
        <span className="text-ink-700">Checkout</span>
      </div>

      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-600">
            Last step
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
            Checkout
          </h1>
          <p className="mt-1 text-xs font-medium text-ink-500 sm:text-sm">
            Fresh vegetables, one tiny form away.
          </p>
        </div>
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-700 hover:text-brand-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to basket
        </Link>
      </div>

      {/* Steps */}
      <div className="mt-5 flex items-center gap-2 overflow-hidden rounded-2xl border border-ink-100 bg-white px-4 py-3 shadow-sm">
        {[
          { label: "Basket", done: true },
          { label: "Details & payment", active: true },
          { label: "Confirmation" },
        ].map((step, index) => (
          <div key={step.label} className="flex items-center gap-2">
            <span
              className={cn(
                "grid h-6 w-6 place-items-center rounded-full text-[10px] font-extrabold",
                step.done
                  ? "bg-brand-600 text-white"
                  : step.active
                    ? "bg-brand-100 text-brand-800 ring-2 ring-brand-200"
                    : "bg-ink-100 text-ink-400"
              )}
            >
              {step.done ? <Check className="h-3 w-3" strokeWidth={3} /> : index + 1}
            </span>
            <span
              className={cn(
                "whitespace-nowrap text-[10px] font-extrabold sm:text-xs",
                step.active ? "text-ink-900" : "text-ink-400"
              )}
            >
              {step.label}
            </span>
            {index < 2 ? <span className="mx-1 h-px w-4 bg-ink-200 sm:w-8" /> : null}
          </div>
        ))}
      </div>

      <form id="checkout-form" onSubmit={handleSubmit} className="mt-5 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          {serverError ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {serverError}
            </div>
          ) : null}

          {/* Contact */}
          <section className="rounded-4xl border border-ink-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand-700">
                <User className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-ink-900">Contact details</h2>
                <p className="text-[11px] text-ink-400">So we can keep you posted</p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Full name" htmlFor="name" error={errors.name} required>
                <Input
                  id="name"
                  value={form.name}
                  onChange={update("name")}
                  placeholder="e.g. Riya Sharma"
                  autoComplete="name"
                  invalid={Boolean(errors.name)}
                  data-invalid={Boolean(errors.name)}
                />
              </Field>
              <Field label="Mobile number" htmlFor="phone" error={errors.phone} required>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                  <Input
                    id="phone"
                    value={form.phone}
                    onChange={update("phone")}
                    placeholder="10-digit mobile number"
                    inputMode="numeric"
                    autoComplete="tel"
                    className="pl-10"
                    invalid={Boolean(errors.phone)}
                    data-invalid={Boolean(errors.phone)}
                  />
                </div>
              </Field>
              <Field
                label="Email (optional)"
                htmlFor="email"
                error={errors.email}
                className="sm:col-span-2"
                hint="We'll send your order confirmation here."
              >
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={update("email")}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="pl-10"
                    invalid={Boolean(errors.email)}
                    data-invalid={Boolean(errors.email)}
                  />
                </div>
              </Field>
            </div>
          </section>

          {/* Address */}
          <section className="rounded-4xl border border-ink-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand-700">
                <MapPin className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-ink-900">Delivery address</h2>
                <p className="text-[11px] text-ink-400">Where should the fresh stuff go?</p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field
                label="House / flat & street"
                htmlFor="line1"
                error={errors.line1}
                className="sm:col-span-2"
                required
              >
                <Input
                  id="line1"
                  value={form.line1}
                  onChange={update("line1")}
                  placeholder="e.g. B-14, Green Park Extension"
                  autoComplete="address-line1"
                  invalid={Boolean(errors.line1)}
                  data-invalid={Boolean(errors.line1)}
                />
              </Field>
              <Field label="Apartment / area (optional)" htmlFor="line2">
                <Input
                  id="line2"
                  value={form.line2}
                  onChange={update("line2")}
                  placeholder="Floor, tower, area"
                  autoComplete="address-line2"
                />
              </Field>
              <Field label="Landmark (optional)" htmlFor="landmark">
                <Input
                  id="landmark"
                  value={form.landmark}
                  onChange={update("landmark")}
                  placeholder="Near metro station, etc."
                />
              </Field>
              <Field label="City" htmlFor="city" error={errors.city} required>
                <Input
                  id="city"
                  value={form.city}
                  onChange={update("city")}
                  placeholder="e.g. New Delhi"
                  autoComplete="address-level2"
                  invalid={Boolean(errors.city)}
                  data-invalid={Boolean(errors.city)}
                />
              </Field>
              <Field label="State" htmlFor="state" error={errors.state} required>
                <Select
                  id="state"
                  value={form.state}
                  onChange={update("state")}
                  invalid={Boolean(errors.state)}
                  data-invalid={Boolean(errors.state)}
                >
                  <option value="">Select state</option>
                  {INDIAN_STATES.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="PIN code" htmlFor="pincode" error={errors.pincode} required>
                <Input
                  id="pincode"
                  value={form.pincode}
                  onChange={update("pincode")}
                  placeholder="6-digit PIN code"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  invalid={Boolean(errors.pincode)}
                  data-invalid={Boolean(errors.pincode)}
                />
              </Field>
            </div>

            <div className="mt-4">
              <Field
                label="Delivery instructions (optional)"
                htmlFor="deliveryNotes"
                hint="Gate code, leave at door, call on arrival…"
              >
                <Textarea
                  id="deliveryNotes"
                  value={form.deliveryNotes}
                  onChange={update("deliveryNotes")}
                  placeholder="Anything our delivery partner should know?"
                  maxLength={300}
                />
              </Field>
            </div>
          </section>

          {/* Payment */}
          <section className="rounded-4xl border border-ink-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand-700">
                <CreditCard className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-ink-900">Payment method</h2>
                <p className="text-[11px] text-ink-400">Choose how you'd like to pay</p>
              </div>
            </div>

            <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
              {PAYMENT_METHODS.map((method) => {
                const Icon = PAYMENT_ICONS[method.id] || CreditCard;
                const active = paymentMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setPaymentMethod(method.id)}
                    aria-pressed={active}
                    className={cn(
                      "relative flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition",
                      active
                        ? "border-brand-600 bg-brand-50/70 ring-2 ring-brand-200"
                        : "border-ink-200 bg-white hover:border-brand-200"
                    )}
                  >
                    <span
                      className={cn(
                        "grid h-9 w-9 place-items-center rounded-xl",
                        active ? "bg-brand-600 text-white" : "bg-ink-50 text-ink-600"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-extrabold text-ink-900">{method.title}</p>
                      <p className="mt-0.5 text-[10px] font-medium leading-4 text-ink-400">
                        {method.description}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "absolute right-3 top-3 grid h-4 w-4 place-items-center rounded-full border",
                        active
                          ? "border-brand-600 bg-brand-600 text-white"
                          : "border-ink-300 bg-white"
                      )}
                    >
                      {active ? <Check className="h-2.5 w-2.5" strokeWidth={3.5} /> : null}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="mt-3 flex items-start gap-1.5 rounded-xl bg-ink-50 px-3 py-2.5 text-[10px] leading-4 text-ink-500">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" />
              Demo checkout — online payments are simulated for this project. No real
              money will be charged. Cash on delivery is always available.
            </p>
          </section>
        </div>

        {/* Order summary */}
        <aside className="lg:sticky lg:top-[164px]">
          <div className="overflow-hidden rounded-4xl border border-ink-100 bg-white shadow-card">
            <div className="flex items-center justify-between border-b border-ink-100 bg-gradient-to-br from-brand-50 via-white to-cream-50 px-5 py-4">
              <div>
                <h2 className="text-base font-extrabold text-ink-900">Order summary</h2>
                <p className="mt-0.5 text-[11px] text-ink-500">{cartCount} items</p>
              </div>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-brand-700 shadow-sm">
                <ShoppingBag className="h-4 w-4" />
              </span>
            </div>

            <div className="max-h-56 space-y-3 overflow-y-auto px-5 py-4">
              {items.map((item) => (
                <div key={item._id} className="flex items-center gap-2.5">
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-ink-100">
                    <ProductImage product={item} className="h-full w-full" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-extrabold text-ink-900">
                      {item.name}
                    </p>
                    <p className="text-[10px] text-ink-400">
                      {item.unit} × {item.qty}
                    </p>
                  </div>
                  <span className="text-[11px] font-extrabold text-ink-900">
                    {formatINR(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-ink-100 px-5 py-4 text-xs">
              <div className="flex justify-between">
                <span className="text-ink-500">Item total</span>
                <span className="font-bold text-ink-800">{formatINR(bill.subtotal)}</span>
              </div>
              {bill.productDiscount > 0 ? (
                <div className="flex justify-between">
                  <span className="text-ink-500">Product discount</span>
                  <span className="font-bold text-brand-700">
                    − {formatINR(bill.productDiscount)}
                  </span>
                </div>
              ) : null}
              {bill.couponDiscount > 0 ? (
                <div className="flex justify-between">
                  <span className="flex items-center gap-1 text-ink-500">
                    <Tag className="h-3 w-3" /> {bill.couponCode}
                  </span>
                  <span className="font-bold text-brand-700">
                    − {formatINR(bill.couponDiscount)}
                  </span>
                </div>
              ) : null}
              <div className="flex justify-between">
                <span className="text-ink-500">Delivery fee</span>
                <span className="font-bold text-ink-800">
                  {bill.deliveryFee === 0 ? "FREE" : formatINR(bill.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500">Handling fee</span>
                <span className="font-bold text-ink-800">{formatINR(bill.handlingFee)}</span>
              </div>
              <div className="mt-1 flex items-center justify-between border-t border-dashed border-ink-200 pt-3">
                <span className="text-sm font-extrabold text-ink-900">To pay</span>
                <span className="text-lg font-extrabold tracking-tight text-ink-900">
                  {formatINR(bill.total)}
                </span>
              </div>
              {bill.savings > 0 ? (
                <div className="rounded-xl bg-brand-50 px-3 py-2 text-[10px] font-bold text-brand-800">
                  You're saving {formatINR(bill.savings)} on this order
                </div>
              ) : null}
              {bill.couponError ? (
                <p className="rounded-xl bg-amber-50 px-3 py-2 text-[10px] font-semibold text-amber-800">
                  {bill.couponError.replace(/\.\s*$/, "")} — we'll place the order
                  without the coupon.
                </p>
              ) : null}
            </div>

            <div className="border-t border-ink-100 px-5 pb-5 pt-4">
              <Button
                type="submit"
                form="checkout-form"
                size="lg"
                loading={submitting}
                className="w-full"
              >
                {submitting ? "Placing your order…" : "Place order"}
                {!submitting ? <ArrowRight className="h-4 w-4" /> : null}
              </Button>
              <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[10px] font-medium text-ink-400">
                <LockKeyhole className="h-3 w-3" /> Safe & secure · No hidden charges
              </p>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
