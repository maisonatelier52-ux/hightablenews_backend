const express = require("express");
const adminVerify = require("../middleware/adminVerify");
const { getHomepageConfig, saveHomepageConfig } = require("../controllers/homepageController");

// ── Public router: GET only (renders the live site) ────────────────────────
const publicRouter = express.Router();
publicRouter.get("/", getHomepageConfig);

// ── Admin router: GET (for the builder to load current config) + PUT (save) ─
const adminRouter = express.Router();
adminRouter.use(adminVerify);
adminRouter.get("/", getHomepageConfig);
adminRouter.put("/", saveHomepageConfig);

module.exports = { publicRouter, adminRouter };
