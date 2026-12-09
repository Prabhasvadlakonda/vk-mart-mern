import { Router } from "express";
import { Admin } from "../models/Admin.js";
import { asyncHandler, isValidEmail } from "../utils/helpers.js";
import { requireAdmin, signAdminToken } from "../middleware/auth.js";

const router = Router();

// Very light brute-force guard for the demo login endpoint.
const attempts = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 8;

function tooManyAttempts(ip) {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || now - entry.first > WINDOW_MS) {
    attempts.set(ip, { first: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_ATTEMPTS;
}

/**
 * POST /api/auth/login
 */
router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const ip = req.ip || "unknown";
    if (tooManyAttempts(ip)) {
      return res
        .status(429)
        .json({ message: "Too many login attempts. Try again in a few minutes." });
    }

    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: "Enter a valid email address." });
    }

    const admin = await Admin.findOne({
      email: String(email).toLowerCase().trim(),
    }).select("+password");

    if (!admin || !(await admin.comparePassword(String(password)))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    attempts.delete(ip);

    res.json({
      token: signAdminToken(admin),
      admin: admin.toSafeJSON(),
    });
  })
);

/**
 * GET /api/auth/me
 */
router.get("/me", requireAdmin, (req, res) => {
  res.json({ admin: req.admin.toSafeJSON() });
});

export default router;
