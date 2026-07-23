const jwt = require("jsonwebtoken");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const AdminUser = require("../models/AdminUser");
const { extractToken } = require("./authMiddleware");

/**
 * Protects every CMS/admin route.
 * - Decodes the JWT
 * - Verifies the token belongs to a real, active AdminUser
 * - Verifies role is "admin" or "superadmin"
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

  if (!decoded || !["admin", "superadmin"].includes(decoded.role)) {
    throw new ApiError(403, "Forbidden — admin role required");
  }

  const admin = await AdminUser.findById(decoded.id);
  if (!admin || !admin.isActive) {
    throw new ApiError(403, "Forbidden — admin account not found or disabled");
  }

  req.admin = admin;
  next();
});

/** Only super admins may pass (user management, creating other admins, etc). */
function requireSuperAdmin(req, res, next) {
  if (!req.admin || req.admin.role !== "superadmin") {
    throw new ApiError(403, "Forbidden — super admin access required");
  }
  next();
}

/** Gate a route behind one of the toggle-able page permissions (superadmin always passes). */
function requirePermission(key) {
  return function permissionGate(req, res, next) {
    if (!req.admin || !req.admin.hasPermission(key)) {
      throw new ApiError(403, "Forbidden — you don't have access to this page");
    }
    next();
  };
}

module.exports = adminVerify;
module.exports.requireSuperAdmin = requireSuperAdmin;
module.exports.requirePermission = requirePermission;