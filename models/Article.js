const mongoose = require("mongoose");

const articleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    excerpt: { type: String, default: "" },
    // Rich content: stored as a flexible block array to match the
    // frontend's article builder (block-based templates), while `contentHtml`
    // holds a rendered/plain fallback for simple consumers.
    content: { type: mongoose.Schema.Types.Mixed, default: [] },
    contentHtml: { type: String, default: "" },

    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "Author" },

    mainImage: { type: String, default: "" }, // Cloudinary URL
    gallery: [{ type: String }],

    status: { type: String, enum: ["draft", "published", "scheduled"], default: "draft" },
    isPublished: { type: Boolean, default: false },
    // When status === "scheduled", this is the exact date/time the article
    // should automatically flip to "published". Ignored otherwise. See
    // utils/scheduledPublisher.js for the sweep that promotes due articles,
    // which runs both on a timer (server.js) and defensively on every
    // public read (articleController.js) so a scheduled article always
    // appears exactly on time regardless of server uptime patterns.
    scheduledFor: { type: Date, default: null },
    newsType: { type: String, default: "news" },
    readTime: { type: String, default: "" },
    date: { type: Date, default: Date.now },

    views: { type: Number, default: 0 },

    seo: {
      metaTitle: { type: String, default: "" },
      metaDescription: { type: String, default: "" },
      ogImage: { type: String, default: "" },
    },

    // The admin panel's article form sends these as flat top-level fields
    // (not nested under `seo`), and they were never declared on the schema
    // at all, so Mongoose silently dropped them on every save.
    metaTitle: { type: String, default: "" },
    metaDescription: { type: String, default: "" },
    imageAlt: { type: String, default: "" },
    keywords: [{ type: String }],
    tags: [{ type: String }],

    // The specific page-builder template + settings chosen for this
    // article's detail page (Full Hero / Split Column / Sticky Sidebar, etc).
    pageBuilder: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

articleSchema.index({ title: "text", excerpt: "text" });

articleSchema.pre("save", function syncPublishedFlag(next) {
  this.isPublished = this.status === "published";
  next();
});

module.exports = mongoose.model("Article", articleSchema);