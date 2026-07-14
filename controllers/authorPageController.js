const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const AuthorDetailPageConfig = require("../models/AuthorDetailPageConfig");

const CONFIG_KEY = "authorDetailPage";

async function getOrCreateConfig() {
  let config = await AuthorDetailPageConfig.findOne({ key: CONFIG_KEY });
  if (!config) {
    config = await AuthorDetailPageConfig.create({ key: CONFIG_KEY, data: {} });
  }
  return config;
}

// @desc    Get Author Detail Page configuration
// @route   GET /api/authorDetailPage   (public)  &  GET /api/admin/authorDetailPage (admin)
// @access  Public / Private
const getAuthorPageConfig = asyncHandler(async (req, res) => {
  const config = await getOrCreateConfig();
  return sendSuccess(res, { data: config.data });
});

// @desc    Update (upsert) Author Detail Page configuration
// @route   PUT /api/admin/authorDetailPage
// @access  Private (admin)
const saveAuthorPageConfig = asyncHandler(async (req, res) => {
  const config = await AuthorDetailPageConfig.findOneAndUpdate(
    { key: CONFIG_KEY },
    { data: req.body, updatedBy: req.admin?._id },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  return sendSuccess(res, { message: "Author Detail Page configuration saved", data: config.data });
});

module.exports = { getAuthorPageConfig, saveAuthorPageConfig };
