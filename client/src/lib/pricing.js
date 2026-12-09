/**
 * Client-side mirror of the server pricing rules. Used only to render live
 * cart previews — the server recalculates every order before accepting it.
 */
export const STORE_RULES = {
  freeDeliveryThreshold: 199,
  deliveryFee: 25,
  handlingFee: 4,
};

export const COUPONS = {
  FRESH10: {
    code: "FRESH10",
    label: "10% off up to ₹50",
    description: "On orders above ₹199",
    type: "percent",
    value: 10,
    maxDiscount: 50,
    minOrder: 199,
  },
  VK50: {
    code: "VK50",
    label: "Flat ₹50 off",
    description: "On orders above ₹499",
    type: "flat",
    value: 50,
    maxDiscount: 50,
    minOrder: 499,
  },
};

export function getCoupon(code) {
  if (!code) return null;
  return COUPONS[String(code).trim().toUpperCase()] || null;
}

export function couponResult(code, subtotal) {
  const coupon = getCoupon(code);
  if (!coupon) {
    return { coupon: null, discount: 0, valid: false, message: "That coupon code is not valid." };
  }
  if (subtotal < coupon.minOrder) {
    return {
      coupon,
      discount: 0,
      valid: false,
      message: `Add ₹${coupon.minOrder - subtotal} more to use ${coupon.code}.`,
    };
  }
  const raw = coupon.type === "percent" ? Math.floor((subtotal * coupon.value) / 100) : coupon.value;
  return {
    coupon,
    discount: Math.min(raw, coupon.maxDiscount, subtotal),
    valid: true,
    message: "",
  };
}

export function computeBill(items = [], couponCode = "") {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const mrpTotal = items.reduce((sum, item) => sum + item.mrp * item.qty, 0);
  const productDiscount = Math.max(0, mrpTotal - subtotal);

  const result = couponCode
    ? couponResult(couponCode, subtotal)
    : { coupon: null, discount: 0, valid: false, message: "" };
  const couponDiscount = result.valid ? result.discount : 0;

  const deliveryFee = subtotal >= STORE_RULES.freeDeliveryThreshold || subtotal === 0 ? 0 : STORE_RULES.deliveryFee;
  const handlingFee = subtotal === 0 ? 0 : STORE_RULES.handlingFee;
  const total = Math.max(0, subtotal - couponDiscount + deliveryFee + handlingFee);
  const amountForFreeDelivery = Math.max(0, STORE_RULES.freeDeliveryThreshold - subtotal);

  return {
    subtotal,
    mrpTotal,
    productDiscount,
    couponCode: result.valid ? result.coupon.code : "",
    couponDiscount,
    deliveryFee,
    handlingFee,
    total,
    savings: productDiscount + couponDiscount,
    amountForFreeDelivery,
    couponError: couponCode && !result.valid ? result.message : "",
  };
}
