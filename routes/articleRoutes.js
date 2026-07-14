const express = require("express");
const adminVerify = require("../middleware/adminVerify");
const {
  createArticle,
  getAllArticlesAdmin,
  getArticleById,
  updateArticle,
  deleteArticle,
  getPublishedArticles,
  getArticleBySlug,
} = require("../controllers/articleController");

// ── Public router: mounted at /api/articles ────────────────────────────────
const publicRouter = express.Router();
publicRouter.get("/", getPublishedArticles);
publicRouter.get("/:slug", getArticleBySlug);

// ── Admin router: mounted at /api/admin/articles ───────────────────────────
const adminRouter = express.Router();
adminRouter.use(adminVerify);
adminRouter.route("/").get(getAllArticlesAdmin).post(createArticle);
adminRouter.route("/:id").get(getArticleById).put(updateArticle).delete(deleteArticle);

module.exports = { publicRouter, adminRouter };
