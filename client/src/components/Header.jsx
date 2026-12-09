import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronRight,
  Clock3,
  MapPin,
  PackageSearch,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import Brand from "./Brand";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { NAV_CATEGORIES } from "../lib/constants";
import { cn } from "../lib/cn";

export default function Header() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { cartCount } = useCart();
  const { isAuthenticated } = useAuth();

  const activeCategory =
    new URLSearchParams(location.search).get("category") || "all";
  const onProducts =
    location.pathname.replace(/\/+$/, "") === "/products";
  const savedPincode = localStorage.getItem("vkmart_pincode") || "110001";
  const deliveryLocation =
    savedPincode === "110001" ? "110001, New Delhi" : savedPincode;

  const submitSearch = (event) => {
    event.preventDefault();
    const value = query.trim();
    navigate(value ? `/products?search=${encodeURIComponent(value)}` : "/products");
  };

  return (
    <header className="relative z-40 lg:sticky lg:top-0">
      {/* Announcement strip */}
      <div className="bg-brand-900 text-brand-50">
        <div className="container-px flex h-8 items-center justify-between gap-3 text-[10px] font-semibold sm:text-[11px]">
          <p className="flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-sun-300" />
            <span className="hidden sm:inline">100% farm-fresh produce, sourced daily</span>
            <span className="sm:hidden">Farm-fresh, every day</span>
          </p>
          <div className="flex items-center gap-4">
            <span className="hidden items-center gap-1.5 sm:flex">
              <Clock3 className="h-3 w-3" /> Delivery in 10 minutes
            </span>
            <span className="hidden items-center gap-1.5 md:flex">
              Free delivery above ₹199
            </span>
            <Link to="/products" className="flex items-center gap-0.5 underline-offset-2 hover:underline">
              Shop now <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>

      <div className="border-b border-ink-100 bg-white/95 shadow-[0_6px_24px_-18px_rgba(20,45,27,0.35)] backdrop-blur-md">
        {/* Main bar */}
        <div className="container-px flex h-16 items-center gap-3 sm:h-[72px] sm:gap-5">
          <Brand />

          <div className="hidden items-center gap-2 border-l border-ink-100 pl-5 lg:flex">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand-700">
              <MapPin className="h-4 w-4" />
            </span>
            <div className="leading-tight">
              <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-400">
                Deliver to
              </p>
              <p className="text-xs font-extrabold text-ink-800">{deliveryLocation}</p>
            </div>
          </div>

          {!onProducts ? (
            <form onSubmit={submitSearch} className="relative hidden flex-1 lg:block">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search tomatoes, spinach, broccoli…"
                aria-label="Search vegetables"
                className="h-11 w-full rounded-2xl border border-ink-100 bg-ink-50/80 pl-11 pr-24 text-sm font-medium text-ink-900 outline-none transition placeholder:text-ink-400 focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-100"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 h-8 -translate-y-1/2 rounded-xl bg-white px-4 text-xs font-extrabold text-brand-700 shadow-sm transition hover:bg-brand-50"
              >
                Search
              </button>
            </form>
          ) : null}

          <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
            <Link
              to="/track"
              className="hidden items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-ink-600 transition hover:bg-ink-50 hover:text-brand-800 md:inline-flex"
            >
              <PackageSearch className="h-4 w-4" />
              Track order
            </Link>
            <Link
              to={isAuthenticated ? "/admin" : "/admin/login"}
              className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold text-ink-600 transition hover:bg-ink-50 hover:text-brand-800 sm:px-3"
              title="Admin dashboard"
            >
              <ShieldCheck className="h-4 w-4" />
              <span className="hidden xl:inline">Admin</span>
            </Link>
            <Link
              to="/cart"
              className="relative inline-flex h-10 items-center gap-2 rounded-2xl bg-brand-700 px-3 text-xs font-extrabold text-white shadow-soft transition hover:bg-brand-800 sm:h-11 sm:px-4"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 ? (
                <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-sun-400 px-1 text-[10px] font-extrabold text-brand-950 ring-2 ring-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              ) : null}
            </Link>
          </div>
        </div>

        {/* Mobile search (the products page has its own live search) */}
        {!onProducts ? (
          <form onSubmit={submitSearch} className="container-px pb-3 lg:hidden">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search fresh vegetables…"
                aria-label="Search vegetables"
                className="h-11 w-full rounded-2xl border border-ink-100 bg-ink-50/80 pl-10 pr-4 text-sm font-medium text-ink-900 outline-none transition placeholder:text-ink-400 focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-100"
              />
            </div>
          </form>
        ) : null}

        {/* Desktop category nav */}
        <nav className="hidden border-t border-ink-100 md:block">
          <div className="container-px flex h-11 items-center gap-1 overflow-x-auto no-scrollbar">
            {NAV_CATEGORIES.map((category) => {
              const active = onProducts && activeCategory === category.slug;
              const href =
                category.slug === "all"
                  ? "/products"
                  : `/products?category=${category.slug}`;
              return (
                <Link
                  key={category.slug}
                  to={href}
                  className={cn(
                    "whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition",
                    active
                      ? "bg-brand-50 text-brand-800"
                      : "text-ink-500 hover:bg-ink-50 hover:text-ink-900"
                  )}
                >
                  {category.name}
                </Link>
              );
            })}
            <span className="ml-auto hidden items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-700 lg:flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500" />
              Delivering now in your area
            </span>
          </div>
        </nav>

        {/* Mobile category chips */}
        <div className="flex gap-2 overflow-x-auto px-4 pb-3 no-scrollbar md:hidden">
          {NAV_CATEGORIES.map((category) => {
            const active = onProducts && activeCategory === category.slug;
            const href =
              category.slug === "all"
                ? "/products"
                : `/products?category=${category.slug}`;
            return (
              <Link
                key={category.slug}
                to={href}
                className={cn(
                  "whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] font-bold transition",
                  active
                    ? "border-brand-700 bg-brand-700 text-white"
                    : "border-ink-200 bg-white text-ink-600"
                )}
              >
                {category.name}
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
}
