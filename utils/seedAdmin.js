/**
 * Run with: npm run seed
 * Creates (or updates the password of) the initial super admin user using
 * the SEED_ADMIN_* values from .env. Safe to re-run.
 */
require("dotenv").config();
const connectDB = require("../config/db");
const AdminUser = require("../models/AdminUser");
const { defaultPermissions } = require("../utils/permissions");

(async () => {
  await connectDB();

  const name = process.env.SEED_ADMIN_NAME || "Super Admin";
  const email = (process.env.SEED_ADMIN_EMAIL || "admin@hightablenews.com").toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD || "ChangeMe123!";

  let admin = await AdminUser.findOne({ email });

  if (admin) {
    admin.name = name;
    admin.password = password; // will be re-hashed by the pre-save hook
    admin.role = "superadmin";
    admin.permissions = defaultPermissions(true);
    admin.isActive = true;
    await admin.save();
    console.log(`✅ Existing super admin updated: ${email}`);
  } else {
    admin = await AdminUser.create({
      name,
      email,
      password,
      role: "superadmin",
      permissions: defaultPermissions(true),
    });
    console.log(`✅ Super admin created: ${email}`);
  }

  console.log("You can now log in with this email/password from the admin panel.");
  process.exit(0);
})().catch((err) => {
  console.error("❌ Seeding failed:", err);
  process.exit(1);
});