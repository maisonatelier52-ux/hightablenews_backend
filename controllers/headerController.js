const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const HeaderConfig = require("../models/HeaderConfig");

const CONFIG_KEY = "header";

async function getOrCreateConfig() {
  let config = await HeaderConfig.findOne({ key: CONFIG_KEY });
  if (!config) {
    config = await HeaderConfig.create({ key: CONFIG_KEY, data: {} });
  }
  return config;
}

// @desc    Get Header configuration
// @route   GET /api/header   (public)  &  GET /api/admin/header (admin)
// @access  Public / Private
const getHeaderConfig = asyncHandler(async (req, res) => {
  const config = await getOrCreateConfig();
  return sendSuccess(res, { data: config.data });
});

// @desc    Update (upsert) Header configuration
// @route   PUT /api/admin/header
// @access  Private (admin)
const saveHeaderConfig = asyncHandler(async (req, res) => {
  const config = await HeaderConfig.findOneAndUpdate(
    { key: CONFIG_KEY },
    { data: req.body, updatedBy: req.admin?._id },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  return sendSuccess(res, { message: "Header configuration saved", data: config.data });
});

module.exports = { getHeaderConfig, saveHeaderConfig };
