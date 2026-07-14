const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const ArticleDetailPageConfig = require("../models/ArticleDetailPageConfig");

const CONFIG_KEY = "articleDetailPage";

async function getOrCreateConfig() {
  let config = await ArticleDetailPageConfig.findOne({ key: CONFIG_KEY });
  if (!config) {
    config = await ArticleDetailPageConfig.create({ key: CONFIG_KEY, data: {} });
  }
  return config;
}

// @desc    Get Article Detail Page configuration
// @route   GET /api/articleDetailPage   (public)  &  GET /api/admin/articleDetailPage (admin)
// @access  Public / Private
const getArticleDetailPageConfig = asyncHandler(async (req, res) => {
  const config = await getOrCreateConfig();
  return sendSuccess(res, { data: config.data });
});

// @desc    Update (upsert) Article Detail Page configuration
// @route   PUT /api/admin/articleDetailPage
// @access  Private (admin)
const saveArticleDetailPageConfig = asyncHandler(async (req, res) => {
  const config = await ArticleDetailPageConfig.findOneAndUpdate(
    { key: CONFIG_KEY },
    { data: req.body, updatedBy: req.admin?._id },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  return sendSuccess(res, { message: "Article Detail Page configuration saved", data: config.data });
});

module.exports = { getArticleDetailPageConfig, saveArticleDetailPageConfig };
