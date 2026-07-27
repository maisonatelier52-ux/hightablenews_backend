const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { sendSuccess } = require("../utils/apiResponse");
const Article = require("../models/Article");
const Category = require("../models/Category");
const { generateUniqueSlug } = require("../utils/slugify");
const { logActivity } = require("../utils/activityLogger");
const { publishDueScheduledArticles } = require("../utils/scheduledPublisher");

async function articleSlugExists(slug, excludeId) {
  const query = { slug };
  if (excludeId) query._id = { $ne: excludeId };
  return Boolean(await Article.findOne(query));
}

const populateOpts = [
  { path: "category", select: "name slug color" },
  { path: "author", select: "name slug avatar profileImage role" },
];

// ─── Admin ───────────────────────────────────────────────────────────────

// @desc    Create article
// @route   POST /api/admin/articles
// @access  Private (admin)
const createArticle = asyncHandler(async (req, res) => {
  const {
    title, excerpt, content, contentHtml, category, author, mainImage, gallery,
    status, scheduledFor, newsType, readTime, date, seo, pageBuilder,
    metaTitle, metaDescription, imageAlt, keywords, tags,
  } = req.body;

  if (!title) throw new ApiError(400, "Title is required");
  if (!category) throw new ApiError(400, "Category is required");

  const categoryExists = await Category.findById(category);
  if (!categoryExists) throw new ApiError(400, "Selected category does not exist");

  // A "scheduled" article must carry a future publish date/time — without
  // one there's nothing for the scheduler to act on, and it would just sit
  // forever looking like it's queued.
  if (status === "scheduled") {
    if (!scheduledFor) throw new ApiError(400, "Scheduled publish date & time is required");
    if (new Date(scheduledFor).getTime() <= Date.now()) {
      throw new ApiError(400, "Scheduled publish date & time must be in the future");
    }
  }

  const slug = await generateUniqueSlug(req.body.slug || title, (s) => articleSlugExists(s));

  const article = await Article.create({
    title, slug, excerpt, content, contentHtml, category, author, mainImage,
    gallery, status: status || "draft",
    scheduledFor: status === "scheduled" ? scheduledFor : null,
    newsType, readTime,
    date: date || Date.now(), seo, pageBuilder,
    metaTitle, metaDescription, imageAlt, keywords, tags,
  });

  await article.populate(populateOpts);

  await logActivity({
    type: article.status === "published" ? "article.published" : "article.created",
    message:
      article.status === "published"
        ? `published the article "${article.title}"`
        : article.status === "scheduled"
        ? `scheduled the article "${article.title}" for ${new Date(article.scheduledFor).toLocaleString()}`
        : `created the article "${article.title}"`,
    req,
    entityId: article._id,
    entityType: "Article",
  });

  return sendSuccess(res, { statusCode: 201, message: "Article created", data: article });
});

// @desc    Get all articles (admin) — supports ?category=&status=&search=&page=&limit=
// @route   GET /api/admin/articles
// @access  Private (admin)
const getAllArticlesAdmin = asyncHandler(async (req, res) => {
  const { category, status, search, page = 1, limit = 50 } = req.query;
  const filter = {};
  if (category) filter.category = category;
  if (status) filter.status = status;
  if (search) filter.$text = { $search: search };

  const skip = (Number(page) - 1) * Number(limit);

  const [articles, total] = await Promise.all([
    Article.find(filter).populate(populateOpts).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Article.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    data: articles,
    meta: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) },
  });
});

// @desc    Get single article by id (admin)
// @route   GET /api/admin/articles/:id
// @access  Private (admin)
const getArticleById = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id).populate(populateOpts);
  if (!article) throw new ApiError(404, "Article not found");
  return sendSuccess(res, { data: article });
});

// @desc    Update article
// @route   PUT /api/admin/articles/:id
// @access  Private (admin)
const updateArticle = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);
  if (!article) throw new ApiError(404, "Article not found");
  const wasPublished = article.status === "published";

  const {
    title, slug, excerpt, content, contentHtml, category, author, mainImage,
    gallery, status, scheduledFor, newsType, readTime, date, seo, pageBuilder,
    metaTitle, metaDescription, imageAlt, keywords, tags,
  } = req.body;

  if (status === "scheduled") {
    const effectiveScheduledFor = scheduledFor !== undefined ? scheduledFor : article.scheduledFor;
    if (!effectiveScheduledFor) throw new ApiError(400, "Scheduled publish date & time is required");
    if (new Date(effectiveScheduledFor).getTime() <= Date.now()) {
      throw new ApiError(400, "Scheduled publish date & time must be in the future");
    }
  }

  if (category) {
    const categoryExists = await Category.findById(category);
    if (!categoryExists) throw new ApiError(400, "Selected category does not exist");
    article.category = category;
  }

  if (slug && slug !== article.slug) {
    article.slug = await generateUniqueSlug(slug, (s) => articleSlugExists(s, article._id));
  } else if (title && title !== article.title && !slug) {
    article.slug = await generateUniqueSlug(title, (s) => articleSlugExists(s, article._id));
  }

  if (title !== undefined) article.title = title;
  if (excerpt !== undefined) article.excerpt = excerpt;
  if (content !== undefined) article.content = content;
  if (contentHtml !== undefined) article.contentHtml = contentHtml;
  if (author !== undefined) article.author = author || undefined;
  if (mainImage !== undefined) article.mainImage = mainImage;
  if (gallery !== undefined) article.gallery = gallery;
  if (status !== undefined) article.status = status;
  if (scheduledFor !== undefined) article.scheduledFor = scheduledFor;
  // Leaving "scheduled" for any other status (published/draft) — clear the
  // stale scheduledFor so the article doesn't carry a leftover future date
  // that no longer means anything.
  if (status !== undefined && status !== "scheduled") article.scheduledFor = null;
  if (newsType !== undefined) article.newsType = newsType;
  if (readTime !== undefined) article.readTime = readTime;
  if (date !== undefined) article.date = date;
  if (seo !== undefined) article.seo = { ...article.seo, ...seo };
  if (pageBuilder !== undefined) article.pageBuilder = pageBuilder;
  if (metaTitle !== undefined) article.metaTitle = metaTitle;
  if (metaDescription !== undefined) article.metaDescription = metaDescription;
  if (imageAlt !== undefined) article.imageAlt = imageAlt;
  if (keywords !== undefined) article.keywords = keywords;
  if (tags !== undefined) article.tags = tags;

  await article.save();
  await article.populate(populateOpts);

  if (!wasPublished && article.status === "published") {
    await logActivity({
      type: "article.published",
      message: `published the article "${article.title}"`,
      req,
      entityId: article._id,
      entityType: "Article",
    });
  } else if (article.status === "scheduled") {
    await logActivity({
      type: "article.updated",
      message: `scheduled the article "${article.title}" for ${new Date(article.scheduledFor).toLocaleString()}`,
      req,
      entityId: article._id,
      entityType: "Article",
    });
  } else {
    await logActivity({
      type: "article.updated",
      message: `updated the article "${article.title}"`,
      req,
      entityId: article._id,
      entityType: "Article",
    });
  }

  return sendSuccess(res, { message: "Article updated", data: article });
});

// @desc    Delete article
// @route   DELETE /api/admin/articles/:id
// @access  Private (admin)
const deleteArticle = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);
  if (!article) throw new ApiError(404, "Article not found");
  await article.deleteOne();
  await logActivity({
    type: "article.deleted",
    message: `deleted the article "${article.title}"`,
    req,
    entityId: article._id,
    entityType: "Article",
  });
  return sendSuccess(res, { message: "Article deleted" });
});

// ─── Public ──────────────────────────────────────────────────────────────

// @desc    Get published articles — supports ?category=&author=&search=&limit=&page=
// @route   GET /api/articles
// @access  Public
const getPublishedArticles = asyncHandler(async (req, res) => {
  // Defensive safety net: promote any "scheduled" articles whose time has
  // already passed before we read, so they show up immediately even if
  // the recurring timer in server.js hasn't ticked yet.
  await publishDueScheduledArticles();

  const { category, author, search, limit = 20, page = 1 } = req.query;
  const filter = { status: "published" };
  if (category) filter.category = category;
  if (author) filter.author = author;
  if (search) filter.$text = { $search: search };

  const skip = (Number(page) - 1) * Number(limit);

  const [articles, total] = await Promise.all([
    Article.find(filter).populate(populateOpts).sort({ date: -1 }).skip(skip).limit(Number(limit)),
    Article.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    data: articles,
    meta: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) },
  });
});

// @desc    Get published articles for one category (by category slug)
// @route   GET /api/categories/:slug/articles
// @access  Public
const getArticlesByCategory = asyncHandler(async (req, res) => {
  await publishDueScheduledArticles();

  const category = await Category.findOne({ slug: req.params.slug, isActive: true });
  if (!category) throw new ApiError(404, "Category not found");

  const articles = await Article.find({ category: category._id, status: "published" })
    .populate(populateOpts)
    .sort({ date: -1 });

  return sendSuccess(res, { data: articles });
});

// @desc    Get a single published article by slug, and increment its view count
// @route   GET /api/articles/:slug
// @access  Public
const getArticleBySlug = asyncHandler(async (req, res) => {
  await publishDueScheduledArticles();

  const article = await Article.findOneAndUpdate(
    { slug: req.params.slug, status: "published" },
    { $inc: { views: 1 } },
    { new: true }
  ).populate(populateOpts);

  if (!article) throw new ApiError(404, "Article not found");
  return sendSuccess(res, { data: article });
});

module.exports = {
  createArticle,
  getAllArticlesAdmin,
  getArticleById,
  updateArticle,
  deleteArticle,
  getPublishedArticles,
  getArticlesByCategory,
  getArticleBySlug,
};