const mongoose = require("mongoose");

const authorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    bio: { type: String, default: "" },
    role: { type: String, default: "" },
    avatar: { type: String, default: "" }, // Cloudinary URL
    profileImage: { type: String, default: "" }, // Cloudinary URL (hero/banner)
    email: { type: String, default: "" },
    socialLinks: {
      twitter: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      facebook: { type: String, default: "" },
      instagram: { type: String, default: "" },
      website: { type: String, default: "" },
    },
    isActive: { type: Boolean, default: true },

    // Admin-panel fields (previously missing from the schema, which is why
    // they always came back empty on edit — Mongoose silently drops any
    // field that isn't declared here, even if it was sent in the request).
    gender: { type: String, default: "" },
    location: { type: String, default: "" },
    // Named `categoryId` (rather than `category`) to match the field name
    // the admin panel and public site already read/write everywhere
    // (formData.categoryId, getAuthorByCategory(), etc.) — no other
    // frontend code needs to change.
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    aboutText: { type: String, default: "" },
    specialization: { type: String, default: "" },
    education: { type: String, default: "" },
    experience: { type: String, default: "" },
    languages: { type: String, default: "" },
    awards: { type: String, default: "" },
    topics: [{ type: String }],
    // Flexible social links list (platform + url pairs) as used by the
    // admin form — kept separate from the legacy `socialLinks` object above
    // so existing data/readers of `socialLinks` keep working unchanged.
    social: [
      {
        _id: false,
        platform: { type: String, default: "" },
        url: { type: String, default: "" },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Author", authorSchema);
