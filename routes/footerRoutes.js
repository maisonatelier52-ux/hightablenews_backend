const express = require("express");
const adminVerify = require("../middleware/adminVerify");
const { getFooterConfig, saveFooterConfig } = require("../controllers/footerController");

// ── Public router: GET only (renders the live site) ────────────────────────
const publicRouter = express.Router();
publicRouter.get("/", getFooterConfig);

// ── Admin router: GET (for the builder to load current config) + PUT (save) ─
const adminRouter = express.Router();
adminRouter.use(adminVerify);
adminRouter.get("/", getFooterConfig);
adminRouter.put("/", saveFooterConfig);

module.exports = { publicRouter, adminRouter };
