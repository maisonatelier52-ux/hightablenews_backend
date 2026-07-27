const multer = require("multer");
const sharp = require("sharp");
const streamifier = require("streamifier");
const cloudinary = require("../config/cloudinary");
const ApiError = require("../utils/ApiError");

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
const MAX_UPLOAD_SIZE_BYTES = 15 * 1024 * 1024; // 15MB raw upload ceiling before compression
const TARGET_MAX_BYTES = 100 * 1024; // 100KB after compression, per spec

// ─── Multer: memory storage, so we can pipe the buffer through sharp
// before ever touching disk or Cloudinary. ──────────────────────────────────
const storage = multer.memoryStorage();

function fileFilter(req, file, cb) {
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    return cb(new ApiError(400, `Invalid file type: ${file.mimetype}. Allowed: ${ALLOWED_MIME_TYPES.join(", ")}`));
  }
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_UPLOAD_SIZE_BYTES },
});

/**
 * Converts an image buffer to WEBP and iteratively reduces quality/size
 * until it's under TARGET_MAX_BYTES (or hits the safety floor), then
 * validates the final size.
 */
async function compressToWebp(buffer) {
  let quality = 80;
  let width; // undefined = keep original width on first pass
  let output = await sharp(buffer).webp({ quality }).toBuffer();

  // Step down quality first, then start downscaling width, until we're
  // under the target size or hit sane floors.
  while (output.length > TARGET_MAX_BYTES && (quality > 30 || width === undefined || width > 480)) {
    if (quality > 30) {
      quality -= 10;
    } else {
      const meta = await sharp(buffer).metadata();
      width = width ? Math.round(width * 0.85) : Math.round((meta.width || 1200) * 0.85);
    }
    output = await sharp(buffer)
      .resize(width ? { width } : undefined)
      .webp({ quality })
      .toBuffer();
  }

  if (output.length > TARGET_MAX_BYTES) {
    throw new ApiError(400, "Could not compress image under 100KB. Try a simpler/smaller source image.");
  }

  return output;
}

/** Streams a buffer up to Cloudinary and resolves with the upload result. */
function streamUpload(buffer, options) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });
    streamifier.createReadStream(buffer).pipe(stream);
  });
}

/**
 * Full pipeline: validate -> convert to WEBP -> compress under 100KB ->
 * upload to Cloudinary. Returns the Cloudinary result plus final byte size.
 */
async function compressAndUploadToCloudinary(file, folder = "hightablenews/media") {
  if (!file || !file.buffer) {
    throw new ApiError(400, "No file provided");
  }
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    throw new ApiError(400, `Invalid file type: ${file.mimetype}`);
  }

  const webpBuffer = await compressToWebp(file.buffer);

  const result = await streamUpload(webpBuffer, {
    folder,
    format: "webp",
    resource_type: "image",
  });

  return { result, size: webpBuffer.length };
}

// ─── Favicon upload: .ico only, uploaded AS-IS (no WEBP conversion) ────────
// Favicons must stay in .ico format (browsers/OS tab-bar chrome expect it),
// and the admin was told size doesn't matter, so this deliberately skips
// the sharp/WEBP pipeline above and just streams the original bytes to
// Cloudinary as a raw asset.
const FAVICON_MIME_TYPES = [
  "image/x-icon",
  "image/vnd.microsoft.icon",
  "application/octet-stream", // some browsers send generic .ico uploads as this
];
const MAX_FAVICON_SIZE_BYTES = 2 * 1024 * 1024; // 2MB is already generous for a favicon

const faviconStorage = multer.memoryStorage();
function faviconFileFilter(req, file, cb) {
  const looksLikeIco = /\.ico$/i.test(file.originalname || "");
  if (!FAVICON_MIME_TYPES.includes(file.mimetype) && !looksLikeIco) {
    return cb(new ApiError(400, "Favicon must be a .ico file"));
  }
  cb(null, true);
}
const faviconUpload = multer({
  storage: faviconStorage,
  fileFilter: faviconFileFilter,
  limits: { fileSize: MAX_FAVICON_SIZE_BYTES },
});

/** Uploads a .ico file to Cloudinary untouched (no resize/reformat). */
async function uploadFaviconToCloudinary(file, folder = "hightablenews/favicon") {
  if (!file || !file.buffer) {
    throw new ApiError(400, "No file provided");
  }
  const result = await streamUpload(file.buffer, {
    folder,
    resource_type: "raw", // .ico isn't one of Cloudinary's transformable image formats
    format: "ico",
    use_filename: true,
  });
  return { result, size: file.buffer.length };
}

module.exports = {
  upload,
  compressAndUploadToCloudinary,
  ALLOWED_MIME_TYPES,
  TARGET_MAX_BYTES,
  faviconUpload,
  uploadFaviconToCloudinary,
};