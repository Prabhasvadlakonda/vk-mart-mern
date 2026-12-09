import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { api } from "../lib/api";
import { computeBill, couponResult } from "../lib/pricing";

const CartContext = createContext(null);

const CART_KEY = "vkmart_cart_v1";
const COUPON_KEY = "vkmart_coupon_v1";

const loadCart = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) => item && (item.id || item._id) && Number(item.qty) > 0
    );
  } catch {
    return [];
  }
};

const itemId = (product) => product?._id || product?.id;

const snapshot = (product) => ({
  _id: itemId(product),
  name: product.name,
  slug: product.slug,
  image: product.image,
  unit: product.unit,
  price: Number(product.price),
  mrp: Number(product.mrp || product.price),
  stock: Number(product.stock ?? 999),
  category: product.category,
});

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);
  const [couponCode, setCouponCode] = useState(
    () => localStorage.getItem(COUPON_KEY) || ""
  );

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    if (couponCode) localStorage.setItem(COUPON_KEY, couponCode);
    else localStorage.removeItem(COUPON_KEY);
  }, [couponCode]);

  const addItem = useCallback((product, qty = 1) => {
    const id = itemId(product);
    if (!id || Number(product.stock) <= 0) return;

    setItems((current) => {
      const existing = current.find((item) => item._id === id);
      if (existing) {
        const stock = Math.max(
          0,
          Number(product.stock ?? item.stock)
        );
        return current.map((item) =>
          item._id === id
            ? {
                ...item,
                stock,
                qty: Math.min(stock, item.qty + qty),
              }
            : item
        );
      }
      return [
        ...current,
        { ...snapshot(product), qty: Math.min(Number(product.stock ?? qty), qty) },
      ];
    });
  }, []);

  const increment = useCallback((id) => {
    setItems((current) =>
      current.map((item) =>
        item._id === id
          ? { ...item, qty: Math.min(item.stock, item.qty + 1) }
          : item
      )
    );
  }, []);

  const decrement = useCallback((id) => {
    setItems((current) =>
      current.flatMap((item) => {
        if (item._id !== id) return [item];
        if (item.qty <= 1) return [];
        return [{ ...item, qty: item.qty - 1 }];
      })
    );
  }, []);

  const setQty = useCallback((id, qty) => {
    setItems((current) =>
      current.flatMap((item) => {
        if (item._id !== id) return [item];
        const next = Math.max(0, Math.min(item.stock, Number(qty) || 0));
        return next === 0 ? [] : [{ ...item, qty: next }];
      })
    );
  }, []);

  const removeItem = useCallback((id) => {
    setItems((current) => current.filter((item) => item._id !== id));
  }, []);

  /**
   * Pull the latest price / stock / availability for everything in the basket.
   * Called when the cart and checkout pages mount so a price or stock change
   * made in the admin dashboard can never surprise the customer at payment.
   */
  const syncCart = useCallback(async () => {
    try {
      const first = await api.get("/products", {
        params: { limit: 48, page: 1 },
      });
      const catalogue = [...(first.data.products || [])];
      const pages = Math.min(20, Number(first.data.pages) || 1);

      for (let page = 2; page <= pages; page += 1) {
        const { data } = await api.get("/products", {
          params: { limit: 48, page },
        });
        catalogue.push(...(data.products || []));
      }

      const live = new Map(
        catalogue.map((product) => [product._id, product])
      );

      setItems((current) => {
        if (!current.length) return current;
        let dirty = false;

        const next = current.flatMap((item) => {
          const product = live.get(item._id);
          if (!product || Number(product.stock) <= 0) {
            dirty = true;
            return [];
          }

          const qty = Math.min(item.qty, Number(product.stock));
          const fresh = { ...snapshot(product), qty };

          if (
            qty !== item.qty ||
            fresh.price !== item.price ||
            fresh.mrp !== item.mrp ||
            fresh.stock !== item.stock ||
            fresh.image !== item.image ||
            fresh.name !== item.name
          ) {
            dirty = true;
          }

          return [fresh];
        });

        return dirty ? next : current;
      });
    } catch {
      // Offline or API hiccup: keep the local snapshot and let checkout
      // validate again server-side.
    }
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setCouponCode("");
    localStorage.removeItem(CART_KEY);
    localStorage.removeItem(COUPON_KEY);
  }, []);

  const applyCoupon = useCallback(
    (code) => {
      const normalized = String(code || "").trim().toUpperCase();
      if (!normalized) return { ok: false, message: "Enter a coupon code." };
      const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
      const result = couponResult(normalized, subtotal);
      if (!result.valid) return { ok: false, message: result.message };
      setCouponCode(normalized);
      return {
        ok: true,
        message: `${normalized} applied — you saved ₹${result.discount}.`,
      };
    },
    [items]
  );

  const removeCoupon = useCallback(() => setCouponCode(""), []);

  const getQty = useCallback(
    (id) => items.find((item) => item._id === id)?.qty || 0,
    [items]
  );

  const bill = useMemo(() => computeBill(items, couponCode), [items, couponCode]);

  const cartCount = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      couponCode,
      bill,
      cartCount,
      subtotal: bill.subtotal,
      savings: bill.savings,
      addItem,
      increment,
      decrement,
      setQty,
      removeItem,
      clearCart,
      syncCart,
      applyCoupon,
      removeCoupon,
      getQty,
      isInCart: (id) => items.some((item) => item._id === id),
    }),
    [
      items,
      couponCode,
      bill,
      cartCount,
      addItem,
      increment,
      decrement,
      setQty,
      removeItem,
      clearCart,
      syncCart,
      applyCoupon,
      removeCoupon,
      getQty,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
