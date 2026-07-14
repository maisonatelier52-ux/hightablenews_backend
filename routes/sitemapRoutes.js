const express = require("express");
const { getSitemapData } = require("../controllers/sitemapController");

const publicRouter = express.Router();
publicRouter.get("/", getSitemapData);

module.exports = { publicRouter };
