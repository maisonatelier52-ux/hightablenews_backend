const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const Settings = require("../models/Settings");

const SETTINGS_KEY = "site";

async function getOrCreateSettings() {
  let settings = await Settings.findOne({ key: SETTINGS_KEY });
  if (!settings) {
    settings = await Settings.create({ key: SETTINGS_KEY });
  }
  return settings;
}

// @desc    Get site settings
// @route   GET /api/settings         (public)
// @route   GET /api/admin/settings   (admin)
// @access  Public / Private
const getSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  return sendSuccess(res, { data: settings });
});

// @desc    Update site settings
// @route   PUT /api/admin/settings
// @access  Private (admin)
const updateSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();

  const {
    siteName, logo, favicon, seoDefaults, socialLinks, contact, analytics,
    robotsMode, robotsCustomContent, robotsDisallow,
    sitemapExcludedPaths, sitemapExtraUrls,
  } = req.body;

  if (siteName !== undefined) settings.siteName = siteName;
  if (logo !== undefined) settings.logo = logo;
  if (favicon !== undefined) settings.favicon = favicon;
  if (seoDefaults !== undefined) settings.seoDefaults = { ...settings.seoDefaults, ...seoDefaults };
  if (socialLinks !== undefined) settings.socialLinks = { ...settings.socialLinks, ...socialLinks };
  if (contact !== undefined) settings.contact = { ...settings.contact, ...contact };
  if (analytics !== undefined) settings.analytics = { ...settings.analytics, ...analytics };
  if (robotsMode !== undefined) settings.robotsMode = robotsMode;
  if (robotsCustomContent !== undefined) settings.robotsCustomContent = robotsCustomContent;
  if (robotsDisallow !== undefined) settings.robotsDisallow = robotsDisallow;
  if (sitemapExcludedPaths !== undefined) settings.sitemapExcludedPaths = sitemapExcludedPaths;
  if (sitemapExtraUrls !== undefined) settings.sitemapExtraUrls = sitemapExtraUrls;

  await settings.save();

  const { logActivity } = require("../utils/activityLogger");
  await logActivity({ type: "settings.updated", message: "updated site settings", req });

  return sendSuccess(res, { message: "Settings updated", data: settings });
});

module.exports = { getSettings, updateSettings };
