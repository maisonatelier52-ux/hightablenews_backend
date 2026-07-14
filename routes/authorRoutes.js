const express = require("express");
const adminVerify = require("../middleware/adminVerify");
const {
  createAuthor,
  getAllAuthorsAdmin,
  getAuthorById,
  updateAuthor,
  deleteAuthor,
  getAuthors,
  getAuthorBySlug,
} = require("../controllers/authorController");

// ── Public router: mounted at /api/authors ─────────────────────────────────
const publicRouter = express.Router();
publicRouter.get("/", getAuthors);
publicRouter.get("/:slug", getAuthorBySlug);

// ── Admin router: mounted at /api/admin/authors ────────────────────────────
const adminRouter = express.Router();
adminRouter.use(adminVerify);
adminRouter.route("/").get(getAllAuthorsAdmin).post(createAuthor);
adminRouter.route("/:id").get(getAuthorById).put(updateAuthor).delete(deleteAuthor);

module.exports = { publicRouter, adminRouter };
