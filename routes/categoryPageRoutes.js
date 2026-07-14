const express = require("express");
const adminVerify = require("../middleware/adminVerify");
const { getCategoryPageConfig, saveCategoryPageConfig } = require("../controllers/categoryPageController");

// ── Public router: GET only (renders the live site) ────────────────────────
const publicRouter = express.Router();
publicRouter.get("/", getCategoryPageConfig);

// ── Admin router: GET (for the builder to load current config) + PUT (save) ─
const adminRouter = express.Router();
adminRouter.use(adminVerify);
adminRouter.get("/", getCategoryPageConfig);
adminRouter.put("/", saveCategoryPageConfig);

module.exports = { publicRouter, adminRouter };
