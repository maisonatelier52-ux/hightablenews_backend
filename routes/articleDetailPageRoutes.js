const express = require("express");
const adminVerify = require("../middleware/adminVerify");
const { getArticleDetailPageConfig, saveArticleDetailPageConfig } = require("../controllers/articleDetailPageController");

// ── Public router: GET only (renders the live site) ────────────────────────
const publicRouter = express.Router();
publicRouter.get("/", getArticleDetailPageConfig);

// ── Admin router: GET (for the builder to load current config) + PUT (save) ─
const adminRouter = express.Router();
adminRouter.use(adminVerify);
adminRouter.get("/", getArticleDetailPageConfig);
adminRouter.put("/", saveArticleDetailPageConfig);

module.exports = { publicRouter, adminRouter };
