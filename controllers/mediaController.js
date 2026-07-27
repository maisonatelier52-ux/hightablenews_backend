const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { sendSuccess } = require("../utils/apiResponse");
const Media = require("../models/Media");
const cloudinary = require("../config/cloudinary");
const { compressAndUploadToCloudinary, uploadFaviconToCloudinary } = require("../middleware/imageUpload");

// @desc    Upload one or more media files (converted to WEBP, compressed under 100KB)
// @route   POST /api/admin/media/upload
// @access  Private (admin)
const uploadMedia = asyncHandler(async (req, res) => {
  const files = req.files && req.files.length ? req.files : req.file ? [req.file] : [];
  if (!files.length) throw new ApiError(400, "No file(s) provided");

  const uploaded = [];
  for (const file of files) {
    // eslint-disable-next-line no-await-in-loop
    const { result, size } = await compressAndUploadToCloudinary(file, "hightablenews/media");
    // eslint-disable-next-line no-await-in-loop
    const media = await Media.create({
      url: result.url,
      secureUrl: result.secure_url,
      publicId: result.public_id,
      type: "image",
      format: result.format,
      size,
      width: result.width,
      height: result.height,
      originalName: file.originalname,
      uploadedBy: req.admin?._id,
    });
    uploaded.push(media);
  }

  return sendSuccess(res, {
    statusCode: 201,
    message: `${uploaded.length} file(s) uploaded`,
    data: uploaded.length === 1 ? uploaded[0] : uploaded,
  });
});

// @desc    Upload a favicon (.ico, stored as-is — no WEBP conversion)
// @route   POST /api/admin/media/upload-favicon
// @access  Private (admin)
const uploadFavicon = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "No favicon file provided");

  const { result, size } = await uploadFaviconToCloudinary(req.file, "hightablenews/favicon");
  const media = await Media.create({
    url: result.url,
    secureUrl: result.secure_url,
    publicId: result.public_id,
    type: "image",
    format: "ico",
    size,
    originalName: req.file.originalname,
    folder: "hightablenews/favicon",
    uploadedBy: req.admin?._id,
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: "Favicon uploaded",
    data: media,
  });
});

// @desc    Get media library (supports ?type=&page=&limit=)
// @route   GET /api/admin/media
// @access  Private (admin)
const getMedia = asyncHandler(async (req, res) => {
  const { type, page = 1, limit = 40 } = req.query;
  const filter = {};
  if (type) filter.type = type;

  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    Media.find(filter).sort({ uploadedAt: -1 }).skip(skip).limit(Number(limit)),
    Media.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    data: items,
    meta: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) },
  });
});

// @desc    Delete media (removes from Cloudinary + DB)
// @route   DELETE /api/admin/media/:id
// @access  Private (admin)
const deleteMedia = asyncHandler(async (req, res) => {
  const media = await Media.findById(req.params.id);
  if (!media) throw new ApiError(404, "Media not found");

  try {
    await cloudinary.uploader.destroy(media.publicId, { resource_type: media.type === "video" ? "video" : "image" });
  } catch (err) {
    // Log but don't block DB cleanup if Cloudinary asset is already gone
    console.warn("Cloudinary destroy warning:", err.message);
  }

  await media.deleteOne();
  return sendSuccess(res, { message: "Media deleted" });
});

module.exports = { uploadMedia, uploadFavicon, getMedia, deleteMedia };