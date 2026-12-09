import { NavLink } from "react-router-dom";
import { Home, LayoutGrid, PackageSearch, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import { cn } from "../lib/cn";

export default function MobileNav() {
  const { cartCount } = useCart();

  const items = [
    { to: "/", label: "Home", icon: Home, end: true },
    { to: "/products", label: "Shop", icon: LayoutGrid },
    { to: "/track", label: "Orders", icon: PackageSearch },
    { to: "/cart", label: "Cart", icon: ShoppingBag, badge: cartCount },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-100 bg-white/95 shadow-[0_-10px_30px_-20px_rgba(20,45,27,0.35)] backdrop-blur-md md:hidden">
      <div className="safe-bottom mx-auto grid max-w-lg grid-cols-4">
        {items.map(({ to, label, icon: Icon, end, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                "relative flex flex-col items-center gap-1 px-2 py-2.5 text-[10px] font-bold transition",
                isActive ? "text-brand-700" : "text-ink-400"
              )
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={cn(
                    "relative grid h-8 w-12 place-items-center rounded-xl transition",
                    isActive && "bg-brand-50"
                  )}
                >
                  <Icon className="h-[18px] w-[18px]" strokeWidth={isActive ? 2.6 : 2} />
                  {badge > 0 ? (
                    <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-sun-400 px-0.5 text-[9px] font-extrabold text-brand-950">
                      {badge > 9 ? "9+" : badge}
                    </span>
                  ) : null}
                </span>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
