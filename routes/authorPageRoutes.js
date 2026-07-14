const express = require("express");
const adminVerify = require("../middleware/adminVerify");
const { getAuthorPageConfig, saveAuthorPageConfig } = require("../controllers/authorPageController");

// ── Public router: GET only (renders the live site) ────────────────────────
const publicRouter = express.Router();
publicRouter.get("/", getAuthorPageConfig);

// ── Admin router: GET (for the builder to load current config) + PUT (save) ─
const adminRouter = express.Router();
adminRouter.use(adminVerify);
adminRouter.get("/", getAuthorPageConfig);
adminRouter.put("/", saveAuthorPageConfig);

module.exports = { publicRouter, adminRouter };
