const express = require("express");
const adminVerify = require("../middleware/adminVerify");
const {
  createCategory,
  getAllCategoriesAdmin,
  getCategoryById,
  updateCategory,
  deleteCategory,
  getCategories,
  getCategoryBySlug,
} = require("../controllers/categoryController");

// ── Public router: mounted at /api/categories ──────────────────────────────
const publicRouter = express.Router();
publicRouter.get("/", getCategories);
publicRouter.get("/:slug", getCategoryBySlug);

// ── Admin router: mounted at /api/admin/categories ─────────────────────────
const adminRouter = express.Router();
adminRouter.use(adminVerify);
adminRouter.route("/").get(getAllCategoriesAdmin).post(createCategory);
adminRouter.route("/:id").get(getCategoryById).put(updateCategory).delete(deleteCategory);

module.exports = { publicRouter, adminRouter };
