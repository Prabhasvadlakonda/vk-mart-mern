/**
 * Static (GitHub Pages) data layer.
 *
 * GitHub Pages can only serve static files, so a deployed Express/MongoDB API
 * cannot run there. This module installs an axios adapter that answers the
 * same endpoints the app already uses, backed by the bundled catalogue seed
 * and `localStorage`. It is only downloaded and installed when the site is
 * built with `VITE_STATIC_DATA=true` (see .github/workflows/deploy-pages.yml),
 * so the normal `npm run dev` / Netlify builds keep using the real API.
 */
import {
  categories as seedCategories,
  products as seedProducts,
} from "../../../server/src/seed/data.js";
import { computeBill } from "./pricing";

const STORE_KEY = "vkmart_static_store_v1";
const TOKEN_PREFIX = "vkmart-static-demo";

const BASE = import.meta.env.BASE_URL || "/";

const DEMO_ADMIN = {
  _id: "64a000000000000000000001",
  name: "VK MART Admin",
  email: import.meta.env.VITE_DEMO_ADMIN_EMAIL || "admin@vkmart.in",
  role: "admin",
};
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_ADMIN_PASSWORD || "Admin@123";

const ORDER_STATUSES = [
  "confirmed",
  "packed",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

const CATEGORY_COVER = {
  "fresh-vegetables": "tomato-hybrid",
  "leafy-greens": "spinach-palak",
  "roots-tubers": "carrot-desi",
  "exotic-vegetables": "broccoli",
  "herbs-seasoning": "coriander",
};

const asset = (slug) => `${BASE}products/${slug}.jpg`;

/* ----------------------------------------------------------------- helpers */

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const escapeRegex = (value = "") =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const slugify = (value = "") =>
  String(value)
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const discountFor = (price, mrp) =>
  mrp > 0 ? Math.max(0, Math.round(((mrp - price) / mrp) * 100)) : 0;

let sequence = 0;
const objectId = () =>
  `65${Date.now().toString(16).padStart(10, "0")}${(sequence++)
    .toString(16)
    .padStart(12, "0")}`.slice(0, 24);

const generateOrderNumber = () => {
  const now = new Date();
  const stamp = [
    now.getFullYear().toString().slice(-2),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  return `VK${stamp}${Math.floor(1000 + Math.random() * 9000)}`;
};

const badRequest = (status, message) => {
  const error = new Error(message);
  error.response = { status, data: { message } };
  return Promise.reject(error);
};

/* -------------------------------------------------------------- seed store */

const seedStore = () => ({
  products: seedProducts.map((product, index) => {
    const createdAt = new Date(Date.UTC(2026, 0, 1) + index * 60000).toISOString();
    return {
      ...product,
      _id: `64${(index + 1).toString(16).padStart(22, "0")}`,
      image: asset(product.slug),
      createdAt,
      updatedAt: createdAt,
    };
  }),
  orders: [],
});

const readStore = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (raw && Array.isArray(raw.products) && Array.isArray(raw.orders)) {
      return raw;
    }
  } catch {
    // Fall through and rebuild the demo store.
  }
  const fresh = seedStore();
  localStorage.setItem(STORE_KEY, JSON.stringify(fresh));
  return fresh;
};

const writeStore = (store) => {
  localStorage.setItem(STORE_KEY, JSON.stringify(store));
  return store;
};

const copy = (value) => JSON.parse(JSON.stringify(value));

/* ------------------------------------------------------------------ queries */

const filterProducts = (store, params = {}) => {
  const {
    search = "",
    category,
    sort = "popular",
    minPrice,
    maxPrice,
    minRating,
    featured,
    inStock,
  } = params;

  let items = store.products.filter((product) => product.isActive !== false);

  if (category && category !== "all") {
    items = items.filter((product) => product.category === category);
  }
  if (featured === "true" || featured === true) {
    items = items.filter((product) => product.featured);
  }
  if (inStock === "true" || inStock === true) {
    items = items.filter((product) => Number(product.stock) > 0);
  }
  if (minPrice !== undefined && minPrice !== "") {
    items = items.filter((product) => Number(product.price) >= Number(minPrice));
  }
  if (maxPrice !== undefined && maxPrice !== "") {
    items = items.filter((product) => Number(product.price) <= Number(maxPrice));
  }
  if (minRating) {
    items = items.filter((product) => Number(product.rating) >= Number(minRating));
  }

  const term = String(search).trim();
  if (term) {
    const rx = new RegExp(escapeRegex(term), "i");
    items = items.filter(
      (product) =>
        rx.test(product.name) ||
        rx.test(product.description || "") ||
        (product.tags || []).some((tag) => rx.test(tag))
    );
  }

  const sorters = {
    popular: (a, b) =>
      Number(b.rating) - Number(a.rating) ||
      Number(b.reviewCount) - Number(a.reviewCount),
    newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    "price-low": (a, b) => Number(a.price) - Number(b.price),
    "price-high": (a, b) => Number(b.price) - Number(a.price),
    discount: (a, b) => Number(b.discount) - Number(a.discount),
  };

  return [...items].sort(sorters[sort] || sorters.popular);
};

const paginate = (items, page = 1, limit = 12, maxLimit = 48) => {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(maxLimit, Math.max(1, Number(limit) || 12));
  const total = items.length;
  return {
    slice: items.slice((safePage - 1) * safeLimit, safePage * safeLimit),
    page: safePage,
    limit: safeLimit,
    total,
    pages: Math.max(1, Math.ceil(total / safeLimit)),
  };
};

const buildStats = (store) => {
  const orders = [...store.orders].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
  const active = orders.filter((order) => order.status !== "cancelled");
  const revenue = active.reduce((sum, order) => sum + order.pricing.total, 0);

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const salesByDay = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = new Date(startOfToday);
    day.setDate(day.getDate() - offset);
    const key = [
      day.getFullYear(),
      String(day.getMonth() + 1).padStart(2, "0"),
      String(day.getDate()).padStart(2, "0"),
    ].join("-");
    const dayOrders = active.filter(
      (order) => order.createdAt.slice(0, 10) === key
    );
    salesByDay.push({
      date: key,
      label: day.toLocaleDateString("en-IN", { weekday: "short" }),
      revenue: dayOrders.reduce((sum, order) => sum + order.pricing.total, 0),
      orders: dayOrders.length,
    });
  }

  const productTotals = new Map();
  active.forEach((order) => {
    order.items.forEach((item) => {
      const entry = productTotals.get(item.product) || {
        _id: item.product,
        name: item.name,
        image: item.image,
        units: 0,
        revenue: 0,
      };
      entry.units += item.qty;
      entry.revenue += item.price * item.qty;
      productTotals.set(item.product, entry);
    });
  });

  return {
    revenue,
    avgOrderValue: active.length ? revenue / active.length : 0,
    totalOrders: orders.length,
    totalProducts: store.products.filter((product) => product.isActive !== false).length,
    totalCustomers: new Set(orders.map((order) => order.customer.phone)).size,
    ordersToday: orders.filter(
      (order) => new Date(order.createdAt) >= startOfToday
    ).length,
    pendingOrders: orders.filter((order) =>
      ["confirmed", "packed", "out_for_delivery"].includes(order.status)
    ).length,
    deliveredOrders: orders.filter((order) => order.status === "delivered").length,
    lowStock: store.products
      .filter(
        (product) =>
          product.isActive !== false && Number(product.stock) <= 15
      )
      .sort((a, b) => Number(a.stock) - Number(b.stock))
      .slice(0, 6),
    recentOrders: orders.slice(0, 6),
    statusBreakdown: ORDER_STATUSES.map((status) => ({
      status,
      count: orders.filter((order) => order.status === status).length,
    })),
    topProducts: [...productTotals.values()]
      .sort((a, b) => b.units - a.units)
      .slice(0, 5),
    salesByDay,
  };
};

/* ------------------------------------------------------------------- router */

const isAuthorized = (config = {}) => {
  const headers = config.headers || {};
  const value =
    typeof headers.get === "function"
      ? headers.get("Authorization")
      : headers.Authorization || headers.authorization;
  return String(value || "").startsWith(`Bearer ${TOKEN_PREFIX}`);
};

const route = async (config) => {
  const method = String(config.method || "get").toUpperCase();
  const path = String(config.url || "")
    .split("?")[0]
    .replace(/^\/+|\/+$/g, "");
  const params = config.params || {};

  let body = config.data;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }
  body = body || {};

  await wait(90 + Math.random() * 120);

  /* ------------------------------------------------------------- catalogue */

  if (method === "GET" && path === "categories") {
    const store = readStore();
    return {
      categories: seedCategories
        .slice()
        .sort((a, b) => a.order - b.order)
        .map((category) => ({
          ...category,
          image: asset(CATEGORY_COVER[category.slug] || "tomato-hybrid"),
          productCount: store.products.filter(
            (product) =>
              product.category === category.slug && product.isActive !== false
          ).length,
        })),
    };
  }

  if (method === "GET" && path === "products") {
    const store = readStore();
    const result = paginate(filterProducts(store, params), params.page, params.limit);
    return {
      products: copy(result.slice),
      total: result.total,
      page: result.page,
      pages: result.pages,
      limit: result.limit,
    };
  }

  if (method === "GET" && /^products\/[^/]+$/.test(path)) {
    const slug = decodeURIComponent(path.split("/")[1]);
    const product = readStore().products.find(
      (item) => item.slug === slug && item.isActive !== false
    );
    if (!product) return badRequest(404, "Product not found.");
    return { product: copy(product) };
  }

  /* ---------------------------------------------------------------- orders */

  if (method === "POST" && path === "orders") {
    const store = readStore();
    const customer = body.customer || {};
    const address = body.address || {};

    if (!customer.name || String(customer.name).trim().length < 2) {
      return badRequest(400, "Please enter your full name.");
    }
    if (!/^[6-9]\d{9}$/.test(String(customer.phone || "").trim())) {
      return badRequest(400, "Please enter a valid 10-digit mobile number.");
    }
    if (!address.line1 || String(address.line1).trim().length < 5) {
      return badRequest(400, "Please enter your street address.");
    }
    if (!address.city || !address.state) {
      return badRequest(400, "Please enter your city and state.");
    }
    if (!/^[1-9]\d{5}$/.test(String(address.pincode || "").trim())) {
      return badRequest(400, "Please enter a valid 6-digit PIN code.");
    }
    if (!Array.isArray(body.items) || body.items.length === 0) {
      return badRequest(400, "Your cart is empty.");
    }

    const items = [];
    for (const raw of body.items) {
      const product = store.products.find(
        (item) => item._id === raw.productId && item.isActive !== false
      );
      if (!product) {
        return badRequest(409, "An item in your cart is no longer available.");
      }
      const qty = Math.min(20, Math.max(1, Number(raw.qty) || 1));
      if (Number(product.stock) < qty) {
        return badRequest(
          409,
          `Only ${product.stock} ${product.unit} of ${product.name} left in stock.`
        );
      }
      items.push({
        product: product._id,
        name: product.name,
        slug: product.slug,
        image: product.image,
        unit: product.unit,
        price: product.price,
        mrp: product.mrp,
        qty,
      });
    }

    const totals = computeBill(items, body.couponCode);
    if (totals.couponError) return badRequest(400, totals.couponError);

    items.forEach((item) => {
      const product = store.products.find((entry) => entry._id === item.product);
      if (product) product.stock = Math.max(0, Number(product.stock) - item.qty);
    });

    const paymentMethod = ["cod", "upi", "card"].includes(body.paymentMethod)
      ? body.paymentMethod
      : "cod";
    const now = new Date().toISOString();

    const order = {
      _id: objectId(),
      orderNumber: generateOrderNumber(),
      customer: {
        name: String(customer.name).trim(),
        phone: String(customer.phone).trim(),
        email: String(customer.email || "").trim().toLowerCase(),
      },
      address: {
        line1: String(address.line1).trim(),
        line2: String(address.line2 || "").trim(),
        landmark: String(address.landmark || "").trim(),
        city: String(address.city).trim(),
        state: String(address.state).trim(),
        pincode: String(address.pincode).trim(),
      },
      items,
      pricing: {
        subtotal: totals.subtotal,
        mrpTotal: totals.mrpTotal,
        productDiscount: totals.productDiscount,
        couponCode: totals.couponCode,
        couponDiscount: totals.couponDiscount,
        deliveryFee: totals.deliveryFee,
        handlingFee: totals.handlingFee,
        total: totals.total,
      },
      paymentMethod,
      paymentStatus: paymentMethod === "cod" ? "pending" : "paid",
      status: "confirmed",
      statusHistory: [{ status: "confirmed", at: now }],
      deliveryNotes: String(body.deliveryNotes || "").slice(0, 300),
      estimatedDelivery: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
      createdAt: now,
      updatedAt: now,
    };

    store.orders.unshift(order);
    writeStore(store);

    return { message: "Order placed successfully.", order: copy(order), status: 201 };
  }

  if (method === "GET" && /^orders\/[^/]+$/.test(path)) {
    const orderNumber = decodeURIComponent(path.split("/")[1]).toUpperCase().trim();
    const order = readStore().orders.find(
      (item) => item.orderNumber === orderNumber
    );
    if (!order) return badRequest(404, "Order not found.");
    return { order: copy(order) };
  }

  /* ------------------------------------------------------------------ auth */

  if (method === "POST" && path === "auth/login") {
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return badRequest(400, "Email and password are required.");
    }
    if (email !== DEMO_ADMIN.email.toLowerCase() || password !== DEMO_PASSWORD) {
      return badRequest(401, "Invalid email or password.");
    }

    return {
      token: `${TOKEN_PREFIX}:${email}`,
      admin: copy(DEMO_ADMIN),
    };
  }

  if (method === "GET" && path === "auth/me") {
    if (!isAuthorized(config)) return badRequest(401, "Not authorized.");
    return { admin: copy(DEMO_ADMIN) };
  }

  /* ----------------------------------------------------------------- admin */

  if (path.startsWith("admin/") && !isAuthorized(config)) {
    return badRequest(401, "Not authorized.");
  }

  if (method === "GET" && path === "admin/stats") {
    return buildStats(readStore());
  }

  if (method === "GET" && path === "admin/products") {
    const store = readStore();
    const { search = "", category, status = "all" } = params;
    let items = [...store.products];

    if (category && category !== "all") {
      items = items.filter((product) => product.category === category);
    }
    if (status === "active") {
      items = items.filter((product) => product.isActive !== false);
    } else if (status === "inactive") {
      items = items.filter((product) => product.isActive === false);
    } else if (status === "out-of-stock") {
      items = items.filter((product) => Number(product.stock) === 0);
    } else if (status === "low-stock") {
      items = items.filter(
        (product) => Number(product.stock) > 0 && Number(product.stock) <= 15
      );
    }

    const term = String(search).trim();
    if (term) {
      const rx = new RegExp(escapeRegex(term), "i");
      items = items.filter(
        (product) =>
          rx.test(product.name) ||
          rx.test(product.category) ||
          (product.tags || []).some((tag) => rx.test(tag))
      );
    }

    items.sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt) ||
        String(a.name).localeCompare(String(b.name))
    );

    const result = paginate(items, params.page, params.limit || 100, 200);
    return {
      products: copy(result.slice),
      total: result.total,
      page: result.page,
      pages: result.pages,
    };
  }

  if (method === "POST" && path === "admin/products") {
    const store = readStore();
    const required = ["name", "category", "unit", "price", "mrp", "image"];
    const missing = required.filter((field) => !body[field]);
    if (missing.length) {
      return badRequest(400, `Missing required field(s): ${missing.join(", ")}`);
    }
    if (!seedCategories.some((category) => category.slug === body.category)) {
      return badRequest(400, "Choose a valid category.");
    }
    if (Number(body.mrp) < Number(body.price)) {
      return badRequest(400, "MRP cannot be lower than the selling price.");
    }

    const base = slugify(body.name) || `product-${Date.now()}`;
    let slug = base;
    let suffix = 2;
    while (store.products.some((product) => product.slug === slug)) {
      slug = `${base}-${suffix}`;
      suffix += 1;
    }

    const now = new Date().toISOString();
    const product = {
      _id: objectId(),
      name: String(body.name).trim(),
      slug,
      category: body.category,
      unit: String(body.unit).trim(),
      price: Number(body.price),
      mrp: Number(body.mrp),
      discount: discountFor(Number(body.price), Number(body.mrp)),
      rating: Number(body.rating) || 0,
      reviewCount: Number(body.reviewCount) || 0,
      stock: Number(body.stock) || 0,
      image: String(body.image).trim(),
      description: String(body.description || "").trim(),
      tags: Array.isArray(body.tags) ? body.tags : [],
      origin: String(body.origin || "India").trim(),
      badge: String(body.badge || "").trim(),
      featured: body.featured === true || body.featured === "true",
      isActive: body.isActive !== false && body.isActive !== "false",
      createdAt: now,
      updatedAt: now,
    };

    store.products.unshift(product);
    writeStore(store);

    return {
      message: "Product created.",
      product: copy(product),
      status: 201,
    };
  }

  if (
    (method === "PUT" || method === "DELETE") &&
    /^admin\/products\/[^/]+$/.test(path)
  ) {
    const id = decodeURIComponent(path.split("/")[2]);
    const store = readStore();
    const index = store.products.findIndex((product) => product._id === id);
    if (index === -1) return badRequest(404, "Product not found.");

    if (method === "DELETE") {
      const [removed] = store.products.splice(index, 1);
      writeStore(store);
      return { message: `${removed.name} deleted.` };
    }

    const product = store.products[index];
    const price = body.price !== undefined ? Number(body.price) : product.price;
    const mrp = body.mrp !== undefined ? Number(body.mrp) : product.mrp;
    if (mrp < price) {
      return badRequest(400, "MRP cannot be lower than the selling price.");
    }

    const updated = {
      ...product,
      ...body,
      _id: product._id,
      price,
      mrp,
      discount: discountFor(price, mrp),
      stock: body.stock !== undefined ? Number(body.stock) : product.stock,
      rating: body.rating !== undefined ? Number(body.rating) : product.rating,
      reviewCount:
        body.reviewCount !== undefined
          ? Number(body.reviewCount)
          : product.reviewCount,
      featured:
        body.featured !== undefined
          ? body.featured === true || body.featured === "true"
          : product.featured,
      isActive:
        body.isActive !== undefined
          ? body.isActive === true || body.isActive === "true"
          : product.isActive,
      tags: Array.isArray(body.tags) ? body.tags : product.tags,
      updatedAt: new Date().toISOString(),
    };

    if (body.name && body.name !== product.name) {
      const base = slugify(body.name) || product.slug;
      let slug = base;
      let suffix = 2;
      while (
        store.products.some(
          (entry) => entry.slug === slug && entry._id !== product._id
        )
      ) {
        slug = `${base}-${suffix}`;
        suffix += 1;
      }
      updated.slug = slug;
    }

    store.products[index] = updated;
    writeStore(store);

    return { message: "Product updated.", product: copy(updated) };
  }

  if (method === "GET" && path === "admin/orders") {
    const store = readStore();
    const { search = "", status = "all" } = params;
    let items = [...store.orders];

    if (status !== "all" && ORDER_STATUSES.includes(status)) {
      items = items.filter((order) => order.status === status);
    }

    const term = String(search).trim();
    if (term) {
      const rx = new RegExp(escapeRegex(term), "i");
      items = items.filter(
        (order) =>
          rx.test(order.orderNumber) ||
          rx.test(order.customer?.name || "") ||
          rx.test(order.customer?.phone || "") ||
          rx.test(order.customer?.email || "")
      );
    }

    items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const result = paginate(items, params.page, params.limit || 50, 100);

    return {
      orders: copy(result.slice),
      total: result.total,
      page: result.page,
      pages: result.pages,
    };
  }

  if (method === "GET" && /^admin\/orders\/[^/]+$/.test(path)) {
    const id = decodeURIComponent(path.split("/")[2]);
    const order = readStore().orders.find((entry) => entry._id === id);
    if (!order) return badRequest(404, "Order not found.");
    return { order: copy(order) };
  }

  if (method === "PATCH" && /^admin\/orders\/[^/]+\/status$/.test(path)) {
    const id = decodeURIComponent(path.split("/")[2]);
    const store = readStore();
    const order = store.orders.find((entry) => entry._id === id);
    if (!order) return badRequest(404, "Order not found.");

    const { status } = body;
    if (!ORDER_STATUSES.includes(status)) {
      return badRequest(
        400,
        `Status must be one of: ${ORDER_STATUSES.join(", ")}`
      );
    }

    if (order.status === status) {
      return { message: "Status unchanged.", order: copy(order) };
    }

    if (order.status === "cancelled" && status !== "cancelled") {
      for (const item of order.items) {
        const product = store.products.find(
          (entry) => entry._id === item.product
        );
        if (!product || Number(product.stock) < item.qty) {
          return badRequest(
            409,
            `Not enough stock to reopen this order (${item.name}).`
          );
        }
      }
      order.items.forEach((item) => {
        const product = store.products.find(
          (entry) => entry._id === item.product
        );
        if (product) product.stock = Number(product.stock) - item.qty;
      });
    }

    if (status === "cancelled" && order.status !== "cancelled") {
      order.items.forEach((item) => {
        const product = store.products.find(
          (entry) => entry._id === item.product
        );
        if (product) product.stock = Number(product.stock) + item.qty;
      });
    }

    order.status = status;
    if (status === "delivered" && order.paymentMethod === "cod") {
      order.paymentStatus = "paid";
    }
    if (status === "cancelled" && order.paymentStatus === "paid") {
      order.paymentStatus = "refunded";
    }
    order.statusHistory = [
      ...(order.statusHistory || []),
      { status, at: new Date().toISOString() },
    ];
    order.updatedAt = new Date().toISOString();
    writeStore(store);

    return {
      message: `Order marked ${status.replaceAll("_", " ")}.`,
      order: copy(order),
    };
  }

  return badRequest(404, `No static handler for ${method} /${path}.`);
};

/* ------------------------------------------------------------------ adapter */

export function installStaticBackend(apiInstance) {
  apiInstance.defaults.adapter = async (config) => {
    const result = await route(config);
    const status = result?.status || 200;
    const data = { ...result };
    delete data.status;

    return {
      data,
      status,
      statusText: status === 201 ? "Created" : "OK",
      headers: { "content-type": "application/json" },
      config,
      request: null,
    };
  };

  return apiInstance;
}
