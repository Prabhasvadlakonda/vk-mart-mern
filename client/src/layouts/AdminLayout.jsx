import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BarChart3,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShieldCheck,
  Sprout,
  X,
} from "lucide-react";
import Brand from "../components/Brand";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { cn } from "../lib/cn";

const NAV = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/orders", label: "Orders", icon: ClipboardList },
];

function SidebarContent({ onNavigate }) {
  const { admin, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.info("You've been signed out.");
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 py-5">
        <Brand compact to="/admin" />
        <span className="rounded-full bg-brand-50 px-2 py-1 text-[9px] font-extrabold uppercase tracking-[0.1em] text-brand-700">
          Admin
        </span>
      </div>

      <nav className="mt-2 flex-1 space-y-1 px-3">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition",
                isActive
                  ? "bg-brand-700 text-white shadow-soft"
                  : "text-ink-600 hover:bg-ink-50 hover:text-ink-900"
              )
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 pb-3">
        <NavLink
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-ink-500 transition hover:bg-ink-50 hover:text-brand-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to store
        </NavLink>
      </div>

      <div className="border-t border-ink-100 p-3">
        <div className="flex items-center gap-2.5 rounded-2xl bg-ink-50 p-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-700 text-xs font-extrabold text-white">
            {(admin?.name || "A")
              .split(" ")
              .map((part) => part[0])
              .slice(0, 2)
              .join("")
              .toUpperCase()}
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-xs font-extrabold text-ink-900">
              {admin?.name || "Store admin"}
            </p>
            <p className="truncate text-[10px] text-ink-400">
              {admin?.email || "admin@vkmart.in"}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sign out"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-ink-400 transition hover:bg-white hover:text-rose-600"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#f4f8f2]">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-ink-100 bg-white lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm"
          />
          <aside className="absolute inset-y-0 left-0 w-72 animate-fade-up bg-white shadow-lift">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-ink-50 text-ink-500"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-60">
        {/* Top bar */}
        <header className="sticky top-0 z-20 border-b border-ink-100 bg-white/90 backdrop-blur-md">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              className="grid h-10 w-10 place-items-center rounded-xl border border-ink-200 bg-white text-ink-700 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="lg:hidden">
              <Brand compact to="/admin" />
            </div>

            <div className="hidden items-center gap-2 lg:flex">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <BarChart3 className="h-4 w-4" />
              </span>
              <div className="leading-tight">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink-400">
                  VK MART
                </p>
                <p className="text-sm font-extrabold text-ink-900">Store control room</p>
              </div>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <span className="hidden items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-brand-700 sm:inline-flex">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-600" />
                Live store
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-50 px-3 py-1.5 text-[10px] font-bold text-ink-500">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Secure session</span>
                <span className="sm:hidden">Admin</span>
              </span>
            </div>
          </div>
        </header>

        <main className="px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
          <Outlet />
        </main>

        <footer className="px-4 pb-6 pt-2 text-center text-[10px] text-ink-400 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5">
            <Sprout className="h-3 w-3" /> VK MART admin · prices, stock and orders in one
            place
          </span>
        </footer>
      </div>
    </div>
  );
}
