const mongoose = require("mongoose");

const SOCIAL_PLATFORMS = [
  "instagram",
  "twitter",
  "facebook",
  "linkedin",
  "youtube",
  "tiktok",
  "medium",
  "substack",
  "reddit",
  "pinterest",
];

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "site" },
    siteName: { type: String, default: "HighTableNews" },
    logo: { type: String, default: "" },
    favicon: { type: String, default: "" },
    seoDefaults: {
      metaTitle: { type: String, default: "" },
      metaDescription: { type: String, default: "" },
      // Site-wide fallback OpenGraph image — used for any page (home,
      // category, about, privacy policy, etc.) that doesn't set its own
      // OG image. Uploaded as WEBP via /api/admin/media/upload.
      ogImage: { type: String, default: "" },
      // Site-wide fallback Twitter Card image. If left empty, the frontend
      // falls back to ogImage above, so admins only need to set this when
      // they want a different image for Twitter specifically.
      twitterImage: { type: String, default: "" },
      keywords: [{ type: String }],
    },
    // A dynamic list rather than fixed keys, so the admin can add/remove any
    // number of social media entries from the Settings page. `platform` is
    // the icon/key used to match this entry up in the Header Builder and
    // Footer Builder's social icon pickers (see lib/socialPlatforms.js on
    // the frontend for the supported list). Only entries with a non-empty
    // `url` are offered as selectable icons on those builder pages.
    socialLinks: {
      type: [
        {
          platform: {
            type: String,
            required: true,
            enum: SOCIAL_PLATFORMS,
          },
          url: { type: String, default: "", trim: true },
        },
      ],
      default: [],
    },
    contact: {
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
      address: { type: String, default: "" },
    },
    analytics: {
      googleAnalyticsId: { type: String, default: "" },
    },

    // ── SEO: robots.txt ──────────────────────────────────────────────────
    robotsMode: { type: String, enum: ["auto", "custom"], default: "auto" },
    robotsCustomContent: { type: String, default: "" },
    robotsDisallow: { type: [String], default: ["/admin"] },

    // ── SEO: sitemap.xml ─────────────────────────────────────────────────
    sitemapExcludedPaths: { type: [String], default: [] },
    sitemapExtraUrls: [
      {
        loc: { type: String, required: true },
        changefreq: {
          type: String,
          enum: ["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"],
          default: "monthly",
        },
        priority: { type: Number, default: 0.5, min: 0, max: 1 },
      },
    ],
  },
  { timestamps: true }
);

// Safety net: no matter where the write comes from (admin UI, a script, a
// legacy/partial document already in the DB), strip out any socialLinks
// entry that doesn't have a valid, non-empty `platform` *before* Mongoose's
// own field-level validators run. Previously a single malformed entry (e.g.
// `{ url: "" }` with no platform) would fail validation for the ENTIRE
// document and block saving the whole settings form.
settingsSchema.pre("validate", function (next) {
  if (Array.isArray(this.socialLinks)) {
    this.socialLinks = this.socialLinks.filter(
      (s) =>
        s &&
        typeof s.platform === "string" &&
        s.platform.trim() !== "" &&
        SOCIAL_PLATFORMS.includes(s.platform.trim())
    );
  }
  next();
});

settingsSchema.statics.SOCIAL_PLATFORMS = SOCIAL_PLATFORMS;

module.exports = mongoose.model("Settings", settingsSchema);