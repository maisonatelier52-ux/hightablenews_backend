const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { sendSuccess } = require("../utils/apiResponse");
const Author = require("../models/Author");
const Article = require("../models/Article");
const { generateUniqueSlug } = require("../utils/slugify");
const { logActivity } = require("../utils/activityLogger");

async function authorSlugExists(slug, excludeId) {
  const query = { slug };
  if (excludeId) query._id = { $ne: excludeId };
  return Boolean(await Author.findOne(query));
}

// @desc    Create author
// @route   POST /api/admin/authors
// @access  Private (admin)
const createAuthor = asyncHandler(async (req, res) => {
  const {
    name, bio, role, avatar, profileImage, email, socialLinks,
    gender, location, categoryId, aboutText, specialization,
    education, experience, languages, awards, topics, social,
  } = req.body;
  if (!name) throw new ApiError(400, "Author name is required");

  const slug = await generateUniqueSlug(req.body.slug || name, (s) => authorSlugExists(s));

  const author = await Author.create({
    name, slug, bio, role, avatar, profileImage, email, socialLinks,
    gender, location, categoryId: categoryId || undefined, aboutText, specialization,
    education, experience, languages, awards, topics, social,
  });
  await logActivity({
    type: "author.created",
    message: `added a new author "${author.name}"`,
    req,
    entityId: author._id,
    entityType: "Author",
  });
  return sendSuccess(res, { statusCode: 201, message: "Author created", data: author });
});

// @desc    Get all authors (admin)
// @route   GET /api/admin/authors
// @access  Private (admin)
const getAllAuthorsAdmin = asyncHandler(async (req, res) => {
  const authors = await Author.find().sort({ createdAt: -1 });
  return sendSuccess(res, { data: authors });
});

// @desc    Get single author
// @route   GET /api/admin/authors/:id
// @access  Private (admin)
const getAuthorById = asyncHandler(async (req, res) => {
  const author = await Author.findById(req.params.id);
  if (!author) throw new ApiError(404, "Author not found");
  return sendSuccess(res, { data: author });
});

// @desc    Update author
// @route   PUT /api/admin/authors/:id
// @access  Private (admin)
const updateAuthor = asyncHandler(async (req, res) => {
  const author = await Author.findById(req.params.id);
  if (!author) throw new ApiError(404, "Author not found");

  const {
    name, slug, bio, role, avatar, profileImage, email, socialLinks, isActive,
    gender, location, categoryId, aboutText, specialization,
    education, experience, languages, awards, topics, social,
  } = req.body;

  if (slug && slug !== author.slug) {
    author.slug = await generateUniqueSlug(slug, (s) => authorSlugExists(s, author._id));
  } else if (name && name !== author.name && !slug) {
    author.slug = await generateUniqueSlug(name, (s) => authorSlugExists(s, author._id));
  }

  if (name !== undefined) author.name = name;
  if (bio !== undefined) author.bio = bio;
  if (role !== undefined) author.role = role;
  if (avatar !== undefined) author.avatar = avatar;
  if (profileImage !== undefined) author.profileImage = profileImage;
  if (email !== undefined) author.email = email;
  if (socialLinks !== undefined) author.socialLinks = { ...author.socialLinks, ...socialLinks };
  if (isActive !== undefined) author.isActive = isActive;
  if (gender !== undefined) author.gender = gender;
  if (location !== undefined) author.location = location;
  if (categoryId !== undefined) author.categoryId = categoryId || undefined;
  if (aboutText !== undefined) author.aboutText = aboutText;
  if (specialization !== undefined) author.specialization = specialization;
  if (education !== undefined) author.education = education;
  if (experience !== undefined) author.experience = experience;
  if (languages !== undefined) author.languages = languages;
  if (awards !== undefined) author.awards = awards;
  if (topics !== undefined) author.topics = topics;
  if (social !== undefined) author.social = social;

  await author.save();
  return sendSuccess(res, { message: "Author updated", data: author });
});

// @desc    Delete author
// @route   DELETE /api/admin/authors/:id
// @access  Private (admin)
const deleteAuthor = asyncHandler(async (req, res) => {
  const author = await Author.findById(req.params.id);
  if (!author) throw new ApiError(404, "Author not found");

  await Article.updateMany({ author: author._id }, { $unset: { author: "" } });
  await author.deleteOne();

  return sendSuccess(res, { message: "Author deleted" });
});

// ─── Public ──────────────────────────────────────────────────────────────

// @desc    Get all active authors
// @route   GET /api/authors
// @access  Public
const getAuthors = asyncHandler(async (req, res) => {
  const authors = await Author.find({ isActive: true }).sort({ name: 1 });
  return sendSuccess(res, { data: authors });
});

// @desc    Get author by slug
// @route   GET /api/authors/:slug
// @access  Public
const getAuthorBySlug = asyncHandler(async (req, res) => {
  const author = await Author.findOne({ slug: req.params.slug, isActive: true });
  if (!author) throw new ApiError(404, "Author not found");
  return sendSuccess(res, { data: author });
});

module.exports = {
  createAuthor,
  getAllAuthorsAdmin,
  getAuthorById,
  updateAuthor,
  deleteAuthor,
  getAuthors,
  getAuthorBySlug,
};
