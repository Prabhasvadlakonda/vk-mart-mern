import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Clock3,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sprout,
  Twitter,
} from "lucide-react";
import Brand from "./Brand";
import { useToast } from "../context/ToastContext";
import { NAV_CATEGORIES } from "../lib/constants";

export default function Footer() {
  const [email, setEmail] = useState("");
  const toast = useToast();

  const subscribe = (event) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    toast.success("You're on the list! Fresh offers are coming your way.");
    setEmail("");
  };

  return (
    <footer className="mt-16 bg-ink-900 text-ink-200">
      <div className="container-px pb-24 pt-12 md:pb-8 md:pt-16">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_0.8fr_0.8fr_1.25fr]">
          <div>
            <Brand light />
            <p className="mt-4 max-w-sm text-sm leading-6 text-ink-300">
              Farm-fresh vegetables, hand-picked greens and everyday staples —
              delivered to your door in 10 minutes. Good food, made easy.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1 text-[10px] font-bold text-brand-200 ring-1 ring-inset ring-white/10">
                <Clock3 className="h-3 w-3" /> 10-min delivery
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1 text-[10px] font-bold text-brand-200 ring-1 ring-inset ring-white/10">
                <Sprout className="h-3 w-3" /> Farm fresh
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1 text-[10px] font-bold text-brand-200 ring-1 ring-inset ring-white/10">
                <ShieldCheck className="h-3 w-3" /> Quality checked
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-white">
              Shop
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV_CATEGORIES.map((category) => (
                <li key={category.slug}>
                  <Link
                    to={
                      category.slug === "all"
                        ? "/products"
                        : `/products?category=${category.slug}`
                    }
                    className="text-ink-300 transition hover:text-white"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-white">
              Company
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/track" className="text-ink-300 transition hover:text-white">
                  Track your order
                </Link>
              </li>
              <li>
                <Link to="/cart" className="text-ink-300 transition hover:text-white">
                  Your cart
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/login"
                  className="text-ink-300 transition hover:text-white"
                >
                  Admin dashboard
                </Link>
              </li>
              <li>
                <a href="#why-us" className="text-ink-300 transition hover:text-white">
                  Why VK MART
                </a>
              </li>
            </ul>
          </div>

          <div>
            <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5">
              <h3 className="text-base font-extrabold text-white">
                Fresh offers in your inbox
              </h3>
              <p className="mt-1 text-xs leading-5 text-ink-300">
                Weekly deals, seasonal picks and recipes. No spam, ever.
              </p>
              <form onSubmit={subscribe} className="mt-4">
                <div className="flex overflow-hidden rounded-xl bg-white p-1">
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    aria-label="Email address"
                    className="min-w-0 flex-1 bg-transparent px-3 text-xs font-semibold text-ink-900 outline-none placeholder:text-ink-400"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-700 text-white transition hover:bg-brand-800"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
              <div className="mt-4 space-y-2 text-xs text-ink-300">
                <p className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-brand-300" /> 1800 123 4567
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-brand-300" /> hello@vkmart.in
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-brand-300" /> New Delhi, India
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-ink-300 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} VK MART. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline">Secure payments · UPI · Cards · COD</span>
            <div className="flex items-center gap-2">
              <Instagram className="h-4 w-4" aria-label="Instagram" />
              <Facebook className="h-4 w-4" aria-label="Facebook" />
              <Twitter className="h-4 w-4" aria-label="Twitter" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
