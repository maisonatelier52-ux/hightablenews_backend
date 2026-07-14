const express = require("express");
const adminVerify = require("../middleware/adminVerify");
const { getHeaderConfig, saveHeaderConfig } = require("../controllers/headerController");

// ── Public router: GET only (renders the live site) ────────────────────────
const publicRouter = express.Router();
publicRouter.get("/", getHeaderConfig);

// ── Admin router: GET (for the builder to load current config) + PUT (save) ─
const adminRouter = express.Router();
adminRouter.use(adminVerify);
adminRouter.get("/", getHeaderConfig);
adminRouter.put("/", saveHeaderConfig);

module.exports = { publicRouter, adminRouter };
