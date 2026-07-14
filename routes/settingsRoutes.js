const express = require("express");
const adminVerify = require("../middleware/adminVerify");
const { getSettings, updateSettings } = require("../controllers/settingsController");

// ── Public router: mounted at /api/settings ─────────────────────────────────
const publicRouter = express.Router();
publicRouter.get("/", getSettings);

// ── Admin router: mounted at /api/admin/settings ────────────────────────────
const adminRouter = express.Router();
adminRouter.use(adminVerify);
adminRouter.get("/", getSettings);
adminRouter.put("/", updateSettings);

module.exports = { publicRouter, adminRouter };
