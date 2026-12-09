export const NAV_CATEGORIES = [
  { name: "All vegetables", slug: "all" },
  { name: "Fresh", slug: "fresh-vegetables" },
  { name: "Leafy greens", slug: "leafy-greens" },
  { name: "Roots", slug: "roots-tubers" },
  { name: "Exotic", slug: "exotic-vegetables" },
  { name: "Herbs", slug: "herbs-seasoning" },
];

export const CATEGORY_EMOJI = {
  "fresh-vegetables": "🍅",
  "leafy-greens": "🥬",
  "roots-tubers": "🥕",
  "exotic-vegetables": "🥦",
  "herbs-seasoning": "🌶️",
};

export const PRODUCT_EMOJI = {
  tomato: "🍅",
  onion: "🧅",
  potato: "🥔",
  cucumber: "🥒",
  capsicum: "🫑",
  brinjal: "🍆",
  okra: "🥬",
  gourd: "🥒",
  beans: "🌱",
  peas: "🫛",
  cabbage: "🥬",
  cauliflower: "🥦",
  corn: "🌽",
  pumpkin: "🎃",
  spinach: "🥬",
  coriander: "🌿",
  mint: "🌿",
  lettuce: "🥗",
  curry: "🌿",
  carrot: "🥕",
  beetroot: "🫜",
  radish: "🥕",
  "sweet potato": "🍠",
  broccoli: "🥦",
  zucchini: "🥒",
  mushroom: "🍄",
  "baby corn": "🌽",
  "cherry tomato": "🍅",
  ginger: "🫚",
  garlic: "🧄",
  chilli: "🌶️",
  lemon: "🍋",
};

export const emojiForProduct = (product) => {
  const haystack = `${product?.name || ""} ${product?.category || ""}`.toLowerCase();
  const match = Object.keys(PRODUCT_EMOJI).find((key) => haystack.includes(key));
  return match ? PRODUCT_EMOJI[match] : CATEGORY_EMOJI[product?.category] || "🥕";
};

export const PRICE_FILTERS = [
  { label: "Any price", value: "" },
  { label: "Under ₹30", value: "30" },
  { label: "Under ₹50", value: "50" },
  { label: "Under ₹80", value: "80" },
  { label: "₹80 & above", value: "80-plus" },
];

export const RATING_FILTERS = [
  { label: "Any rating", value: "" },
  { label: "4.5★ & above", value: "4.5" },
  { label: "4★ & above", value: "4" },
  { label: "3.5★ & above", value: "3.5" },
];

export const SORT_OPTIONS = [
  { label: "Popularity", value: "popular" },
  { label: "Biggest discount", value: "discount" },
  { label: "Price: low to high", value: "price-low" },
  { label: "Price: high to low", value: "price-high" },
  { label: "Newest first", value: "newest" },
];

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

export const PAYMENT_METHODS = [
  {
    id: "cod",
    title: "Cash on delivery",
    description: "Pay when your order arrives",
    emoji: "💵",
  },
  {
    id: "upi",
    title: "UPI",
    description: "GPay, PhonePe, Paytm & more",
    emoji: "📱",
  },
  {
    id: "card",
    title: "Card",
    description: "Credit or debit card",
    emoji: "💳",
  },
];

export const POPULAR_SEARCHES = ["Tomato", "Spinach", "Broccoli", "Mushroom", "Carrot"];
