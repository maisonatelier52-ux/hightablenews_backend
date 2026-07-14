const mongoose = require("mongoose");

// ArticleDetailPageConfig is stored as a single flexible JSON document (the admin's
// page-builder layout/config). We keep one canonical document identified
// by a fixed "key" so GET/PUT always operate on the same record
// (create-if-missing "upsert" pattern), matching how the frontend builder
// reads/writes one config object at a time.
const ArticleDetailPageConfigSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "articleDetailPage" },
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "AdminUser" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ArticleDetailPageConfig", ArticleDetailPageConfigSchema);
