const express = require("express");
const adminVerify = require("../middleware/adminVerify");
const {
  subscribe,
  getAllSubscribers,
  getSubscriberStats,
  deleteSubscriber,
} = require("../controllers/subscriberController");

// ── Public router: mounted at /api/subscribers ──────────────────────────────
const publicRouter = express.Router();
publicRouter.post("/", subscribe);

// ── Admin router: mounted at /api/admin/subscribers ─────────────────────────
const adminRouter = express.Router();
adminRouter.use(adminVerify);
adminRouter.get("/", getAllSubscribers);
adminRouter.get("/stats", getSubscriberStats);
adminRouter.delete("/:id", deleteSubscriber);

module.exports = { publicRouter, adminRouter };
