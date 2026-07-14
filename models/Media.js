const mongoose = require("mongoose");

const mediaSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    secureUrl: { type: String, default: "" },
    publicId: { type: String, required: true }, // Cloudinary public_id (needed to delete)
    type: { type: String, enum: ["image", "video"], default: "image" },
    format: { type: String, default: "" },
    size: { type: Number, default: 0 }, // bytes, after compression
    width: { type: Number },
    height: { type: Number },
    originalName: { type: String, default: "" },
    folder: { type: String, default: "hightablenews/media" },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "AdminUser" },
  },
  { timestamps: { createdAt: "uploadedAt", updatedAt: true } }
);

module.exports = mongoose.model("Media", mediaSchema);
