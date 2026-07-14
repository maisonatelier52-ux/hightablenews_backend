const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { sendSuccess } = require("../utils/apiResponse");
const Category = require("../models/Category");
const Article = require("../models/Article");
const { generateUniqueSlug } = require("../utils/slugify");
const { logActivity } = require("../utils/activityLogger");

async function categorySlugExists(slug, excludeId) {
  const query = { slug };
  if (excludeId) query._id = { $ne: excludeId };
  return Boolean(await Category.findOne(query));
}

// @desc    Create category
// @route   POST /api/admin/categories
// @access  Private (admin)
const createCategory = asyncHandler(async (req, res) => {
  const {
    name, description, color, image, isActive, order,
    position, isVisible, showInTopNav,
    bannerImage, bannerImageAlt, seoTitle, seoDescription,
  } = req.body;
  if (!name) throw new ApiError(400, "Category name is required");

  const slug = req.body.slug
    ? await generateUniqueSlug(req.body.slug, (s) => categorySlugExists(s))
    : await generateUniqueSlug(name, (s) => categorySlugExists(s));

  const category = await Category.create({
    name, slug, description, color, image, isActive, order,
    position, isVisible, showInTopNav,
    bannerImage, bannerImageAlt, seoTitle, seoDescription,
  });
  await logActivity({
    type: "category.created",
    message: `added a new category "${category.name}"`,
    req,
    entityId: category._id,
    entityType: "Category",
  });
  return sendSuccess(res, { statusCode: 201, message: "Category created", data: category });
});

// @desc    Get all categories (admin)
// @route   GET /api/admin/categories
// @access  Private (admin)
const getAllCategoriesAdmin = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ order: 1, createdAt: -1 });
  return sendSuccess(res, { data: categories });
});

// @desc    Get single category
// @route   GET /api/admin/categories/:id
// @access  Private (admin)
const getCategoryById = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, "Category not found");
  return sendSuccess(res, { data: category });
});

// @desc    Update category
// @route   PUT /api/admin/categories/:id
// @access  Private (admin)
const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, "Category not found");

  const {
    name, slug, description, color, image, isActive, order,
    position, isVisible, showInTopNav,
    bannerImage, bannerImageAlt, seoTitle, seoDescription,
  } = req.body;

  if (slug && slug !== category.slug) {
    category.slug = await generateUniqueSlug(slug, (s) => categorySlugExists(s, category._id));
  } else if (name && name !== category.name && !slug) {
    category.slug = await generateUniqueSlug(name, (s) => categorySlugExists(s, category._id));
  }

  if (name !== undefined) category.name = name;
  if (description !== undefined) category.description = description;
  if (color !== undefined) category.color = color;
  if (image !== undefined) category.image = image;
  if (isActive !== undefined) category.isActive = isActive;
  if (order !== undefined) category.order = order;
  if (position !== undefined) category.position = position;
  if (isVisible !== undefined) category.isVisible = isVisible;
  if (showInTopNav !== undefined) category.showInTopNav = showInTopNav;
  if (bannerImage !== undefined) category.bannerImage = bannerImage;
  if (bannerImageAlt !== undefined) category.bannerImageAlt = bannerImageAlt;
  if (seoTitle !== undefined) category.seoTitle = seoTitle;
  if (seoDescription !== undefined) category.seoDescription = seoDescription;

  await category.save();
  return sendSuccess(res, { message: "Category updated", data: category });
});

// @desc    Delete category (and its articles, matching original mock behavior)
// @route   DELETE /api/admin/categories/:id
// @access  Private (admin)
const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, "Category not found");

  await Article.deleteMany({ category: category._id });
  await category.deleteOne();

  return sendSuccess(res, { message: "Category and its articles deleted" });
});

// ─── Public ──────────────────────────────────────────────────────────────

// @desc    Get all active categories
// @route   GET /api/categories
// @access  Public
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ order: 1, name: 1 });
  return sendSuccess(res, { data: categories });
});

// @desc    Get single category by slug
// @route   GET /api/categories/:slug
// @access  Public
const getCategoryBySlug = asyncHandler(async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug, isActive: true });
  if (!category) throw new ApiError(404, "Category not found");
  return sendSuccess(res, { data: category });
});

module.exports = {
  createCategory,
  getAllCategoriesAdmin,
  getCategoryById,
  updateCategory,
  deleteCategory,
  getCategories,
  getCategoryBySlug,
};
