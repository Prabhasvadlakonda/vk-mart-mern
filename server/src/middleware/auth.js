import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { Admin } from "../models/Admin.js";
import { asyncHandler } from "../utils/helpers.js";

export const signAdminToken = (admin) =>
  jwt.sign({ id: admin._id.toString(), role: admin.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

export const requireAdmin = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "Please sign in to continue." });
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    return res
      .status(401)
      .json({ message: "Your session has expired. Please sign in again." });
  }

  const admin = await Admin.findById(payload.id);
  if (!admin) {
    return res.status(401).json({ message: "Admin account no longer exists." });
  }

  req.admin = admin;
  next();
});
