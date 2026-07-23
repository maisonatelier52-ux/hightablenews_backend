const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { sendSuccess } = require("../utils/apiResponse");
const AdminUser = require("../models/AdminUser");
const { PERMISSION_KEYS, defaultPermissions } = require("../utils/permissions");

/** Keeps only known permission keys, coerces to boolean, fills the rest with false. */
function sanitizePermissions(input) {
  const clean = defaultPermissions(false);
  if (input && typeof input === "object") {
    for (const key of PERMISSION_KEYS) {
      if (key in input) clean[key] = Boolean(input[key]);
    }
  }
  return clean;
}

// @desc    List every admin-panel user
// @route   GET /api/admin/users
// @access  Private (superadmin)
const listUsers = asyncHandler(async (req, res) => {
  const users = await AdminUser.find().sort({ createdAt: 1 });
  return sendSuccess(res, { data: users.map((u) => u.toSafeObject()) });
});

// @desc    Create a new admin-panel user
// @route   POST /api/admin/users
// @access  Private (superadmin)
const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, isActive, permissions } = req.body;

  if (!name || !email || !password) {
    throw new ApiError(400, "Name, email and password are required");
  }
  if (password.length < 6) {
    throw new ApiError(400, "Password must be at least 6 characters");
  }

  const exists = await AdminUser.findOne({ email: email.toLowerCase().trim() });
  if (exists) throw new ApiError(409, "A user with this email already exists");

  const finalRole = role === "superadmin" ? "superadmin" : "admin";

  const user = await AdminUser.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password,
    role: finalRole,
    isActive: isActive === undefined ? true : Boolean(isActive),
    permissions: finalRole === "superadmin" ? defaultPermissions(true) : sanitizePermissions(permissions),
    createdBy: req.admin._id,
  });

  return sendSuccess(res, { statusCode: 201, message: "User created", data: user.toSafeObject() });
});

// @desc    Update an admin-panel user (profile, role, status, permissions, password)
// @route   PUT /api/admin/users/:id
// @access  Private (superadmin)
const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, email, password, role, isActive, permissions } = req.body;

  const user = await AdminUser.findById(id);
  if (!user) throw new ApiError(404, "User not found");

  const isSelf = String(user._id) === String(req.admin._id);

  if (email && email.toLowerCase().trim() !== user.email) {
    const exists = await AdminUser.findOne({ email: email.toLowerCase().trim() });
    if (exists) throw new ApiError(409, "A user with this email already exists");
    user.email = email.toLowerCase().trim();
  }

  if (name) user.name = name.trim();

  if (role) {
    if (isSelf && role !== "superadmin") {
      throw new ApiError(400, "You can't remove your own super admin role");
    }
    user.role = role === "superadmin" ? "superadmin" : "admin";
  }

  if (isActive !== undefined) {
    if (isSelf && !isActive) throw new ApiError(400, "You can't deactivate your own account");
    user.isActive = Boolean(isActive);
  }

  if (permissions && user.role !== "superadmin") {
    user.permissions = sanitizePermissions(permissions);
  }
  if (user.role === "superadmin") {
    user.permissions = defaultPermissions(true);
  }

  if (password) {
    if (password.length < 6) throw new ApiError(400, "Password must be at least 6 characters");
    user.password = password; // re-hashed by the pre-save hook
  }

  await user.save();

  return sendSuccess(res, { message: "User updated", data: user.toSafeObject() });
});

// @desc    Delete an admin-panel user
// @route   DELETE /api/admin/users/:id
// @access  Private (superadmin)
const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (String(id) === String(req.admin._id)) {
    throw new ApiError(400, "You can't delete your own account");
  }

  const user = await AdminUser.findById(id);
  if (!user) throw new ApiError(404, "User not found");

  if (user.role === "superadmin") {
    const superAdminCount = await AdminUser.countDocuments({ role: "superadmin" });
    if (superAdminCount <= 1) {
      throw new ApiError(400, "At least one super admin must remain");
    }
  }

  await user.deleteOne();

  return sendSuccess(res, { message: "User deleted" });
});

module.exports = { listUsers, createUser, updateUser, deleteUser };