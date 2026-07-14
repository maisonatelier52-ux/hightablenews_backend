const jwt = require("jsonwebtoken");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const AdminUser = require("../models/AdminUser");
const { extractToken } = require("./authMiddleware");

/**
 * Protects every CMS/admin route.
 * - Decodes the JWT
 * - Verifies the token belongs to a real, active AdminUser
 * - Verifies role === "admin" (or "editor" if you choose to allow it per-route)
 * - Blocks the request (401/403) on any failure
 * Attaches the admin document to req.admin on success.
 */
const adminVerify = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    throw new ApiError(401, "Not authorized — admin token missing");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new ApiError(401, "Not authorized — invalid or expired admin token");
  }

  if (!decoded || decoded.role !== "admin") {
    throw new ApiError(403, "Forbidden — admin role required");
  }

  const admin = await AdminUser.findById(decoded.id);
  if (!admin || !admin.isActive) {
    throw new ApiError(403, "Forbidden — admin account not found or disabled");
  }

  req.admin = admin;
  next();
});

module.exports = adminVerify;
