const mongoose = require("mongoose");

// A lightweight, append-only log of noteworthy admin/system events, used to
// power the "Recent Activity" feed on the admin Dashboard. Kept intentionally
// generic (type + message + optional meta) so any part of the app can log
// an event without needing its own dedicated schema.
const activityLogSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: [
        "article.created",
        "article.updated",
        "article.published",
        "article.deleted",
        "category.created",
        "category.updated",
        "category.deleted",
        "author.created",
        "author.updated",
        "author.deleted",
        "page.created",
        "page.updated",
        "page.published",
        "page.deleted",
        "subscriber.joined",
        "settings.updated",
        "header.updated",
        "footer.updated",
        "homepage.updated",
        "media.uploaded",
        "user.created",
        "admin.login",
      ],
      index: true,
    },
    message: { type: String, required: true }, // human-readable, e.g. 'published "Global Markets Rally"'
    actorName: { type: String, default: "Admin" }, // display name at time of the event
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "AdminUser" },
    entityId: { type: mongoose.Schema.Types.ObjectId },
    entityType: { type: String }, // 'Article' | 'Page' | 'Category' | ...
    meta: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

activityLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model("ActivityLog", activityLogSchema);
