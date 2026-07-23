const express = require("express");

const authRoutes = require("./authRoutes");
const userRoutes = require("./userRoutes");
const adminUserRoutes = require("./adminUserRoutes");
const mediaRoutes = require("./mediaRoutes");

const categoryRoutes = require("./categoryRoutes");
const authorRoutes = require("./authorRoutes");
const articleRoutes = require("./articleRoutes");
const headerRoutes = require("./headerRoutes");
const footerRoutes = require("./footerRoutes");
const homepageRoutes = require("./homepageRoutes");
const categoryPageRoutes = require("./categoryPageRoutes");
const articleDetailPageRoutes = require("./articleDetailPageRoutes");
const authorPageRoutes = require("./authorPageRoutes");
const pageRoutes = require("./pageRoutes");
const settingsRoutes = require("./settingsRoutes");
const subscriberRoutes = require("./subscriberRoutes");
const dashboardRoutes = require("./dashboardRoutes");
const sitemapRoutes = require("./sitemapRoutes");

const router = express.Router();

// ─── Health check ───────────────────────────────────────────────────────────
router.get("/health", (req, res) => res.json({ success: true, message: "API is healthy", data: null }));

// ─── Auth (admin) & Users (readers) ─────────────────────────────────────────
router.use("/auth", authRoutes);
router.use("/users", userRoutes);

// ─── Public, read-only routes (consumed by the user-facing website) ────────
router.use("/categories", categoryRoutes.publicRouter);
router.use("/authors", authorRoutes.publicRouter);
router.use("/articles", articleRoutes.publicRouter);
router.use("/header", headerRoutes.publicRouter);
router.use("/footer", footerRoutes.publicRouter);
router.use("/homepage", homepageRoutes.publicRouter);
router.use("/category-page-config", categoryPageRoutes.publicRouter);
router.use("/article-detail-page-config", articleDetailPageRoutes.publicRouter);
router.use("/author-page-config", authorPageRoutes.publicRouter);
router.use("/pages", pageRoutes.publicRouter);
router.use("/settings", settingsRoutes.publicRouter);
router.use("/subscribers", subscriberRoutes.publicRouter);
router.use("/sitemap-data", sitemapRoutes.publicRouter);
// Nested public route: GET /api/categories/:slug/articles
router.get("/categories/:slug/articles", require("../controllers/articleController").getArticlesByCategory);

// ─── Admin-only routes (all protected by adminVerify inside each router) ───
router.use("/admin/categories", categoryRoutes.adminRouter);
router.use("/admin/authors", authorRoutes.adminRouter);
router.use("/admin/articles", articleRoutes.adminRouter);
router.use("/admin/media", mediaRoutes);
router.use("/admin/header", headerRoutes.adminRouter);
router.use("/admin/footer", footerRoutes.adminRouter);
router.use("/admin/homepage", homepageRoutes.adminRouter);
router.use("/admin/category-page-config", categoryPageRoutes.adminRouter);
router.use("/admin/article-detail-page-config", articleDetailPageRoutes.adminRouter);
router.use("/admin/author-page-config", authorPageRoutes.adminRouter);
router.use("/admin/pages", pageRoutes.adminRouter);
router.use("/admin/settings", settingsRoutes.adminRouter);
router.use("/admin/subscribers", subscriberRoutes.adminRouter);
router.use("/admin/dashboard", dashboardRoutes.adminRouter);
// Admin-panel user management (Users page) — super admin only, gated inside the router.
router.use("/admin/users", adminUserRoutes);

module.exports = router;