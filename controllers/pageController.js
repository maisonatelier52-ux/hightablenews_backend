const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { sendSuccess } = require("../utils/apiResponse");
const Page = require("../models/Page");
const { generateUniqueSlug } = require("../utils/slugify");
const { logActivity } = require("../utils/activityLogger");

async function pageSlugExists(slug, excludeId) {
  const query = { slug };
  if (excludeId) query._id = { $ne: excludeId };
  return Boolean(await Page.findOne(query));
}

// @desc    Create a custom page
// @route   POST /api/admin/pages
// @access  Private (admin)
const createPage = asyncHandler(async (req, res) => {
  const { title, content, status, seo, layout, blocks, sidebarBlocks, design } = req.body;
  if (!title) throw new ApiError(400, "Title is required");

  const slug = await generateUniqueSlug(req.body.slug || title, (s) => pageSlugExists(s));
  const page = await Page.create({
    title,
    slug,
    content,
    status,
    seo,
    layout,
    blocks: Array.isArray(blocks) ? blocks : [],
    sidebarBlocks: Array.isArray(sidebarBlocks) ? sidebarBlocks : [],
    design,
  });

  await logActivity({
    type: "page.created",
    message: `created the page "${page.title}"`,
    req,
    entityId: page._id,
    entityType: "Page",
  });

  return sendSuccess(res, { statusCode: 201, message: "Page created", data: page });
});

// @desc    Get all pages (admin)
// @route   GET /api/admin/pages
// @access  Private (admin)
const getAllPagesAdmin = asyncHandler(async (req, res) => {
  const pages = await Page.find().sort({ createdAt: -1 });
  return sendSuccess(res, { data: pages });
});

// @desc    Get single page (admin)
// @route   GET /api/admin/pages/:id
// @access  Private (admin)
const getPageById = asyncHandler(async (req, res) => {
  const page = await Page.findById(req.params.id);
  if (!page) throw new ApiError(404, "Page not found");
  return sendSuccess(res, { data: page });
});

// @desc    Update page
// @route   PUT /api/admin/pages/:id
// @access  Private (admin)
const updatePage = asyncHandler(async (req, res) => {
  const page = await Page.findById(req.params.id);
  if (!page) throw new ApiError(404, "Page not found");

  const { title, slug, content, status, seo, layout, blocks, sidebarBlocks, design } = req.body;
  const wasPublished = page.status === "published";

  if (slug && slug !== page.slug) {
    page.slug = await generateUniqueSlug(slug, (s) => pageSlugExists(s, page._id));
  } else if (title && title !== page.title && !slug) {
    page.slug = await generateUniqueSlug(title, (s) => pageSlugExists(s, page._id));
  }

  if (title !== undefined) page.title = title;
  if (content !== undefined) page.content = content;
  if (status !== undefined) page.status = status;
  if (seo !== undefined) page.seo = { ...page.seo, ...seo };
  if (layout !== undefined) page.layout = layout;
  if (blocks !== undefined) page.blocks = Array.isArray(blocks) ? blocks : [];
  if (sidebarBlocks !== undefined) page.sidebarBlocks = Array.isArray(sidebarBlocks) ? sidebarBlocks : [];
  if (design !== undefined) page.design = { ...(page.design?.toObject ? page.design.toObject() : page.design), ...design };

  await page.save();

  if (!wasPublished && page.status === "published") {
    await logActivity({
      type: "page.published",
      message: `published the page "${page.title}"`,
      req,
      entityId: page._id,
      entityType: "Page",
    });
  } else {
    await logActivity({
      type: "page.updated",
      message: `updated the page "${page.title}"`,
      req,
      entityId: page._id,
      entityType: "Page",
    });
  }

  return sendSuccess(res, { message: "Page updated", data: page });
});

// @desc    Delete page
// @route   DELETE /api/admin/pages/:id
// @access  Private (admin)
const deletePage = asyncHandler(async (req, res) => {
  const page = await Page.findById(req.params.id);
  if (!page) throw new ApiError(404, "Page not found");
  await page.deleteOne();
  await logActivity({
    type: "page.deleted",
    message: `deleted the page "${page.title}"`,
    req,
    entityId: page._id,
    entityType: "Page",
  });
  return sendSuccess(res, { message: "Page deleted" });
});

// @desc    Get a published page by slug (public)
// @route   GET /api/pages/:slug
// @access  Public
const getPageBySlug = asyncHandler(async (req, res) => {
  const page = await Page.findOne({ slug: req.params.slug, status: "published" });
  if (!page) throw new ApiError(404, "Page not found");
  return sendSuccess(res, { data: page });
});

// @desc    List all published pages (public) — used to build the sitemap
// @route   GET /api/pages
// @access  Public
const getAllPublishedPages = asyncHandler(async (req, res) => {
  const pages = await Page.find({ status: "published" }).select("title slug updatedAt seo");
  return sendSuccess(res, { data: pages });
});

module.exports = {
  createPage,
  getAllPagesAdmin,
  getPageById,
  updatePage,
  deletePage,
  getPageBySlug,
  getAllPublishedPages,
};
