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

/**
 * Normalizes whatever the client sent for socialLinks into a clean
 * [{ platform, url }] array:
 *   - drops anything that isn't a valid, supported platform key
 *   - trims the url, defaulting to ""
 *   - drops duplicate platforms (keeps the last one sent)
 * This is what actually prevents the
 * "socialLinks.0.platform: Path `platform` is required" crash — instead of
 * passing a possibly-malformed array straight to `settings.save()`, we
 * clean it here first so a bad/incomplete row is silently dropped rather
 * than failing the whole request.
 */
function sanitizeSocialLinks(input) {
  if (!Array.isArray(input)) return [];
  const byPlatform = new Map();
  for (const entry of input) {
    if (!entry || typeof entry.platform !== "string") continue;
    const platform = entry.platform.trim();
    if (!platform || !Settings.SOCIAL_PLATFORMS.includes(platform)) continue;
    const url = typeof entry.url === "string" ? entry.url.trim() : "";
    byPlatform.set(platform, { platform, url });
  }
  return Array.from(byPlatform.values());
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
  // socialLinks is a list now (not a fixed-key object), so it's replaced
  // wholesale rather than shallow-merged — but sanitized first so a bad
  // or incomplete entry from the client can never fail the whole save.
  if (socialLinks !== undefined) settings.socialLinks = sanitizeSocialLinks(socialLinks);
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