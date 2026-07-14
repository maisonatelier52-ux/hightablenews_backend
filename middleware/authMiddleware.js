const jwt = require("jsonwebtoken");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const AdminUser = require("../models/AdminUser");
const User = require("../models/User");

function extractToken(req) {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) return header.slice(7).trim();
  if (req.cookies && req.cookies.token) return req.cookies.token;
  return null;
}

/**
 * General-purpose JWT validation, for future extensibility (any protected
 * route that just needs "is this a logged-in identity", admin or user).
 * Attaches req.auth = { id, role } on success.
 */
const protect = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) throw new ApiError(401, "Not authorized, no token provided");

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new ApiError(401, "Not authorized, token invalid or expired");
  }

  req.auth = decoded; // { id, role }
  next();
});

/** Optional auth: attaches req.auth if a valid token is present, but never blocks the request. */
const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) return next();
  try {
    req.auth = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    // ignore invalid/expired token for optional auth
  }
  next();
});

/** Loads the full end-user (reader) document onto req.user (role === "user"). */
const requireUser = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) throw new ApiError(401, "Not authorized, please log in");

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new ApiError(401, "Not authorized, token invalid or expired");
  }

  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) throw new ApiError(401, "User not found or inactive");

  req.user = user;
  next();
});

module.exports = { protect, optionalAuth, requireUser, extractToken };
