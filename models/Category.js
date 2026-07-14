const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, default: "" },
    color: { type: String, default: "" },
    image: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },

    // Admin-panel fields (previously missing from the schema, which is why
    // they always came back empty on edit — Mongoose silently drops any
    // field that isn't declared here, even if it was sent in the request).
    position: { type: Number, default: 99 },
    isVisible: { type: Boolean, default: true },
    showInTopNav: { type: Boolean, default: true },
    bannerImage: { type: String, default: "" }, // Cloudinary URL
    bannerImageAlt: { type: String, default: "" },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Category", categorySchema);
