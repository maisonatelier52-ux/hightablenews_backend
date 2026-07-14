const express = require("express");
const adminVerify = require("../middleware/adminVerify");
const {
  createPage,
  getAllPagesAdmin,
  getPageById,
  updatePage,
  deletePage,
  getPageBySlug,
  getAllPublishedPages,
} = require("../controllers/pageController");

// ── Public router: mounted at /api/pages ────────────────────────────────────
const publicRouter = express.Router();
publicRouter.get("/", getAllPublishedPages);
publicRouter.get("/:slug", getPageBySlug);

// ── Admin router: mounted at /api/admin/pages ───────────────────────────────
const adminRouter = express.Router();
adminRouter.use(adminVerify);
adminRouter.route("/").get(getAllPagesAdmin).post(createPage);
adminRouter.route("/:id").get(getPageById).put(updatePage).delete(deletePage);

module.exports = { publicRouter, adminRouter };
