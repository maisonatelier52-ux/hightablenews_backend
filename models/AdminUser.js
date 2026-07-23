const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { PERMISSION_KEYS, defaultPermissions } = require("../utils/permissions");

const adminUserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, minlength: 6, select: false },
    // "superadmin"  -> always has every permission, can manage other users
    //                  (including creating more super admins), can never
    //                  be permission-restricted.
    // "admin"       -> a regular staff user; access to each admin-panel
    //                  page is controlled by the `permissions` map below.
    role: { type: String, enum: ["superadmin", "admin"], default: "admin" },
    // One boolean per toggle-able admin-panel page (see utils/permissions.js).
    // Ignored entirely for superadmins, who always have full access.
    permissions: {
      type: Object,
      default: () => defaultPermissions(false),
    },
    avatar: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "AdminUser" },
  },
  { timestamps: true }
);

adminUserSchema.pre("save", async function hashPassword(next) {
  if (this.isModified("permissions")) {
    // Always store a clean, complete permissions object (unknown keys
    // stripped, missing keys defaulted to false) regardless of what was
    // assigned to the document.
    const clean = defaultPermissions(false);
    const current = this.permissions || {};
    for (const key of PERMISSION_KEYS) {
      if (key in current) clean[key] = Boolean(current[key]);
    }
    this.permissions = clean;
  }

  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

adminUserSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

/** Whether this admin can access the given permission-gated page. */
adminUserSchema.methods.hasPermission = function hasPermission(key) {
  if (this.role === "superadmin") return true;
  return Boolean(this.permissions && this.permissions[key]);
};

adminUserSchema.methods.toSafeObject = function toSafeObject() {
  return {
    _id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    permissions: this.role === "superadmin" ? defaultPermissions(true) : this.permissions || defaultPermissions(false),
    avatar: this.avatar,
    isActive: this.isActive,
    lastLoginAt: this.lastLoginAt,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model("AdminUser", adminUserSchema);