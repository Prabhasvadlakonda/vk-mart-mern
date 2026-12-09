export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export const escapeRegex = (value = "") =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const generateOrderNumber = () => {
  const now = new Date();
  const stamp = [
    now.getFullYear().toString().slice(-2),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  const random = Math.floor(1000 + Math.random() * 9000);
  return `VK${stamp}${random}`;
};

export const slugify = (value = "") =>
  value
    .toString()
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const isValidPhone = (phone = "") => /^[6-9]\d{9}$/.test(String(phone).trim());

export const isValidPincode = (pincode = "") => /^[1-9]\d{5}$/.test(String(pincode).trim());

export const isValidEmail = (email = "") =>
  !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
