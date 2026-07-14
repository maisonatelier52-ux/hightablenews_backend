const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const HomepageConfig = require("../models/HomepageConfig");

const CONFIG_KEY = "homepage";

async function getOrCreateConfig() {
  let config = await HomepageConfig.findOne({ key: CONFIG_KEY });
  if (!config) {
    config = await HomepageConfig.create({ key: CONFIG_KEY, data: {} });
  }
  return config;
}

// @desc    Get Homepage configuration
// @route   GET /api/homepage   (public)  &  GET /api/admin/homepage (admin)
// @access  Public / Private
const getHomepageConfig = asyncHandler(async (req, res) => {
  const config = await getOrCreateConfig();
  return sendSuccess(res, { data: config.data });
});

// @desc    Update (upsert) Homepage configuration
// @route   PUT /api/admin/homepage
// @access  Private (admin)
const saveHomepageConfig = asyncHandler(async (req, res) => {
  const config = await HomepageConfig.findOneAndUpdate(
    { key: CONFIG_KEY },
    { data: req.body, updatedBy: req.admin?._id },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  return sendSuccess(res, { message: "Homepage configuration saved", data: config.data });
});

module.exports = { getHomepageConfig, saveHomepageConfig };
