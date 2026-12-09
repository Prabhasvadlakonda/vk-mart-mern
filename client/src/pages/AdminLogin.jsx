import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Clock3,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sprout,
} from "lucide-react";
import Brand from "../components/Brand";
import Button from "../components/ui/Button";
import { Field, Input } from "../components/ui/Field";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getErrorMessage } from "../lib/api";

export default function AdminLogin() {
  const { login, isAuthenticated, checking } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || "/admin";

  if (isAuthenticated && !checking) {
    return <Navigate to={from} replace />;
  }

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setError("");
  };

  const fillDemo = () => {
    setForm({ email: "admin@vkmart.in", password: "Admin@123" });
    setError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.email || !form.password) {
      setError("Please enter your email and password.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const admin = await login(form.email.trim(), form.password);
      toast.success(`Welcome back, ${admin.name.split(" ").pop()}.`);
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Unable to sign in. Please try again."));
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f8f2] lg:grid lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-ink-900 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-brand-600/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-sun-400/10 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 dot-grid opacity-10" />

        <div className="relative">
          <Brand light />
        </div>

        <div className="relative max-w-md">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-200 ring-1 ring-inset ring-white/15">
            <ShieldCheck className="h-3 w-3" /> Store control room
          </span>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.08] tracking-tight xl:text-5xl">
            Keep the shelves
            <br />
            <span className="font-display font-semibold italic text-brand-300">
              fresh & full.
            </span>
          </h1>
          <p className="mt-4 text-sm leading-6 text-ink-300">
            Update prices, add seasonal produce and move orders from packed to
            delivered — all from one calm dashboard.
          </p>

          <div className="mt-7 grid grid-cols-2 gap-2.5">
            {[
              { icon: Sprout, title: "Live catalogue", text: "Add or edit veggies" },
              { icon: Clock3, title: "Order flow", text: "Update in one click" },
              { icon: BadgeCheck, title: "Stock alerts", text: "Never run empty" },
              { icon: ShieldCheck, title: "Secure login", text: "Admin-only access" },
            ].map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 backdrop-blur"
              >
                <Icon className="h-4 w-4 text-brand-300" />
                <p className="mt-2 text-xs font-extrabold">{title}</p>
                <p className="mt-0.5 text-[10px] text-ink-400">{text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex items-center gap-3">
          <div className="flex -space-x-2 text-lg">
            {["🥕", "🥦", "🍅", "🥬"].map((emoji) => (
              <span
                key={emoji}
                className="grid h-9 w-9 place-items-center rounded-full border-2 border-ink-900 bg-ink-800"
              >
                {emoji}
              </span>
            ))}
          </div>
          <p className="text-[11px] leading-4 text-ink-400">
            33 fresh picks · 5 categories
            <br />
            One very organised store.
          </p>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8 lg:min-h-0">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Brand />
          </div>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[11px] font-bold text-ink-500 transition hover:text-brand-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to storefront
          </Link>

          <div className="mt-5 rounded-[2rem] border border-ink-100 bg-white p-6 shadow-card sm:p-8">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-700 text-white shadow-soft">
              <LockKeyhole className="h-5 w-5" />
            </span>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-ink-900">
              Admin sign in
            </h1>
            <p className="mt-1 text-sm text-ink-500">
              Manage products, prices and orders.
            </p>

            <form onSubmit={submit} className="mt-6 space-y-4">
              <Field label="Email address" htmlFor="admin-email" required>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                  <Input
                    id="admin-email"
                    type="email"
                    value={form.email}
                    onChange={update("email")}
                    placeholder="admin@vkmart.in"
                    autoComplete="username"
                    className="pl-10"
                  />
                </div>
              </Field>

              <Field label="Password" htmlFor="admin-password" required>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                  <Input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={update("password")}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="pl-10 pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-ink-400 hover:bg-ink-50 hover:text-ink-700"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </Field>

              {error ? (
                <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
                  {error}
                </p>
              ) : null}

              <Button
                type="submit"
                size="lg"
                loading={loading}
                className="w-full"
              >
                {loading ? "Signing in…" : "Sign in to dashboard"}
                {!loading ? <ArrowRight className="h-4 w-4" /> : null}
              </Button>
            </form>

            <div className="mt-5 rounded-2xl border border-dashed border-brand-200 bg-brand-50/60 p-3.5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-700">
                    Demo credentials
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-ink-600">
                    admin@vkmart.in
                  </p>
                  <p className="text-[11px] font-semibold text-ink-600">Admin@123</p>
                </div>
                <button
                  type="button"
                  onClick={fillDemo}
                  className="rounded-xl bg-white px-3 py-2 text-[10px] font-extrabold text-brand-800 shadow-sm ring-1 ring-brand-200 transition hover:bg-brand-100"
                >
                  Fill in
                </button>
              </div>
            </div>
          </div>

          <p className="mt-4 text-center text-[10px] text-ink-400">
            VK MART store manager · Admin access only
          </p>
        </div>
      </div>
    </div>
  );
}
