const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const CategoryPageConfig = require("../models/CategoryPageConfig");

const CONFIG_KEY = "categoryPage";

async function getOrCreateConfig() {
  let config = await CategoryPageConfig.findOne({ key: CONFIG_KEY });
  if (!config) {
    config = await CategoryPageConfig.create({ key: CONFIG_KEY, data: {} });
  }
  return config;
}

// @desc    Get Category Page configuration
// @route   GET /api/categoryPage   (public)  &  GET /api/admin/categoryPage (admin)
// @access  Public / Private
const getCategoryPageConfig = asyncHandler(async (req, res) => {
  const config = await getOrCreateConfig();
  return sendSuccess(res, { data: config.data });
});

// @desc    Update (upsert) Category Page configuration
// @route   PUT /api/admin/categoryPage
// @access  Private (admin)
const saveCategoryPageConfig = asyncHandler(async (req, res) => {
  const config = await CategoryPageConfig.findOneAndUpdate(
    { key: CONFIG_KEY },
    { data: req.body, updatedBy: req.admin?._id },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  return sendSuccess(res, { message: "Category Page configuration saved", data: config.data });
});

module.exports = { getCategoryPageConfig, saveCategoryPageConfig };
