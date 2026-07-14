const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const FooterConfig = require("../models/FooterConfig");

const CONFIG_KEY = "footer";

async function getOrCreateConfig() {
  let config = await FooterConfig.findOne({ key: CONFIG_KEY });
  if (!config) {
    config = await FooterConfig.create({ key: CONFIG_KEY, data: {} });
  }
  return config;
}

// @desc    Get Footer configuration
// @route   GET /api/footer   (public)  &  GET /api/admin/footer (admin)
// @access  Public / Private
const getFooterConfig = asyncHandler(async (req, res) => {
  const config = await getOrCreateConfig();
  return sendSuccess(res, { data: config.data });
});

// @desc    Update (upsert) Footer configuration
// @route   PUT /api/admin/footer
// @access  Private (admin)
const saveFooterConfig = asyncHandler(async (req, res) => {
  const config = await FooterConfig.findOneAndUpdate(
    { key: CONFIG_KEY },
    { data: req.body, updatedBy: req.admin?._id },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  return sendSuccess(res, { message: "Footer configuration saved", data: config.data });
});

module.exports = { getFooterConfig, saveFooterConfig };
