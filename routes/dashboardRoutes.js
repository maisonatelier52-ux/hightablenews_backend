const express = require("express");
const adminVerify = require("../middleware/adminVerify");
const { getDashboardStats, getRecentActivity } = require("../controllers/dashboardController");

const adminRouter = express.Router();
adminRouter.use(adminVerify);
adminRouter.get("/stats", getDashboardStats);
adminRouter.get("/activity", getRecentActivity);

module.exports = { adminRouter };
