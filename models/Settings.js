const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "site" },
    siteName: { type: String, default: "HighTableNews" },
    logo: { type: String, default: "" },
    favicon: { type: String, default: "" },
    seoDefaults: {
      metaTitle: { type: String, default: "" },
      metaDescription: { type: String, default: "" },
      ogImage: { type: String, default: "" },
      keywords: [{ type: String }],
    },
    socialLinks: {
      twitter: { type: String, default: "" },
      facebook: { type: String, default: "" },
      instagram: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      youtube: { type: String, default: "" },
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
    // "auto" builds a sensible default (allow all, disallow /admin, link to
    // the sitemap). "custom" serves `robotsCustomContent` verbatim, letting
    // the admin fully control the file from the panel.
    robotsMode: { type: String, enum: ["auto", "custom"], default: "auto" },
    robotsCustomContent: { type: String, default: "" },
    robotsDisallow: { type: [String], default: ["/admin"] },

    // ── SEO: sitemap.xml ─────────────────────────────────────────────────
    // Auto-generated from published Articles/Categories/Authors/Pages.
    // `sitemapExcludedPaths` lets the admin hide specific URLs (by path,
    // e.g. "/some-old-page"), and `sitemapExtraUrls` lets them add ones the
    // generator wouldn't otherwise know about.
    sitemapExcludedPaths: { type: [String], default: [] },
    sitemapExtraUrls: [
      {
        loc: { type: String, required: true }, // path, e.g. "/careers"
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

module.exports = mongoose.model("Settings", settingsSchema);
