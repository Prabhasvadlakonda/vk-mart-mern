import { env } from "../config/env.js";

/**
 * Store-wide pricing rules. Keep this as the single source of truth; the
 * client mirrors these numbers only for live cart previews, while every order
 * is recalculated here before it is saved.
 */
export const COUPONS = {
  FRESH10: {
    code: "FRESH10",
    label: "10% off up to ₹50",
    type: "percent",
    value: 10,
    maxDiscount: 50,
    minOrder: 199,
  },
  VK50: {
    code: "VK50",
    label: "Flat ₹50 off on ₹499+",
    type: "flat",
    value: 50,
    maxDiscount: 50,
    minOrder: 499,
  },
};

export function findCoupon(code) {
  if (!code) return null;
  return COUPONS[String(code).trim().toUpperCase()] || null;
}

export function calculateCouponDiscount(coupon, subtotal) {
  if (!coupon) return { discount: 0, valid: true };
  if (subtotal < coupon.minOrder) {
    return {
      discount: 0,
      valid: false,
      message: `Add ₹${(coupon.minOrder - subtotal).toFixed(0)} more to use ${coupon.code}`,
    };
  }
  const raw =
    coupon.type === "percent"
      ? Math.floor((subtotal * coupon.value) / 100)
      : coupon.value;
  return {
    discount: Math.min(raw, coupon.maxDiscount, subtotal),
    valid: true,
  };
}

export function computeTotals(items, couponCode = "") {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const mrpTotal = items.reduce((sum, item) => sum + item.mrp * item.qty, 0);
  const productDiscount = Math.max(0, mrpTotal - subtotal);

  const coupon = findCoupon(couponCode);
  const couponResult = calculateCouponDiscount(coupon, subtotal);
  const couponDiscount = couponResult.discount;

  const deliveryFee =
    subtotal >= env.freeDeliveryThreshold ? 0 : env.deliveryFee;
  const handlingFee = env.handlingFee;
  const total = Math.max(
    0,
    subtotal - couponDiscount + deliveryFee + handlingFee
  );

  return {
    subtotal,
    mrpTotal,
    productDiscount,
    couponCode: coupon && couponResult.valid ? coupon.code : "",
    couponDiscount,
    deliveryFee,
    handlingFee,
    total,
    savings: productDiscount + couponDiscount,
    freeDeliveryThreshold: env.freeDeliveryThreshold,
    couponError:
      coupon && !couponResult.valid ? couponResult.message : null,
  };
}

export const storeRules = {
  freeDeliveryThreshold: env.freeDeliveryThreshold,
  deliveryFee: env.deliveryFee,
  handlingFee: env.handlingFee,
  coupons: Object.values(COUPONS),
};
