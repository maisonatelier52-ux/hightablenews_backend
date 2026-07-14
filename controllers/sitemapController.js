const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const Settings = require("../models/Settings");
const Article = require("../models/Article");
const Category = require("../models/Category");
const Author = require("../models/Author");
const Page = require("../models/Page");

const SETTINGS_KEY = "site";

// @desc    Everything the frontend needs to build /sitemap.xml and
//          /robots.txt in one round trip: published articles, categories,
//          authors, pages, plus the admin's sitemap/robots configuration.
// @route   GET /api/sitemap-data
// @access  Public
const getSitemapData = asyncHandler(async (req, res) => {
  const [settings, articles, categories, authors, pages] = await Promise.all([
    Settings.findOne({ key: SETTINGS_KEY }),
    Article.find({ status: "published" }).select("slug updatedAt date category").populate({ path: "category", select: "slug" }),
    Category.find().select("slug updatedAt"),
    Author.find().select("slug updatedAt"),
    Page.find({ status: "published" }).select("slug updatedAt seo"),
  ]);

  return sendSuccess(res, {
    data: {
      articles: articles
        .filter((a) => a.category?.slug)
        .map((a) => ({ slug: a.slug, categorySlug: a.category.slug, updatedAt: a.updatedAt || a.date })),
      categories: categories.map((c) => ({ slug: c.slug, updatedAt: c.updatedAt })),
      authors: authors.map((a) => ({ slug: a.slug, updatedAt: a.updatedAt })),
      pages: pages
        .filter((p) => !p.seo?.noIndex)
        .map((p) => ({ slug: p.slug, updatedAt: p.updatedAt })),
      robotsMode: settings?.robotsMode || "auto",
      robotsCustomContent: settings?.robotsCustomContent || "",
      robotsDisallow: settings?.robotsDisallow || ["/admin"],
      sitemapExcludedPaths: settings?.sitemapExcludedPaths || [],
      sitemapExtraUrls: settings?.sitemapExtraUrls || [],
    },
  });
});

module.exports = { getSitemapData };
