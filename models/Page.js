const mongoose = require("mongoose");

const pageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    content: { type: String, default: "" }, // Legacy HTML/Markdown fallback (pre-builder pages)
    status: { type: String, enum: ["draft", "published"], default: "draft" },

    // ── Page Builder ────────────────────────────────────────────────────
    // `layout` decides the wrapper the blocks render inside (full width,
    // boxed/contained, or with a sidebar on either side). `blocks` is an
    // ordered list of { id, type, data } — the same shape used by the
    // Homepage Builder — built from lib/pageBlockDefinitions.js on the
    // frontend. `sidebarBlocks` only renders when `layout` includes a
    // sidebar.
    layout: {
      type: String,
      enum: ["full-width", "boxed", "sidebar-left", "sidebar-right"],
      default: "boxed",
    },
    blocks: { type: [mongoose.Schema.Types.Mixed], default: [] },
    sidebarBlocks: { type: [mongoose.Schema.Types.Mixed], default: [] },

    // ── Global page design ──────────────────────────────────────────────
    // Page-wide typography/color controls the admin can set from the
    // builder's "Design" tab. Individual blocks can still override these
    // (e.g. a heading block's own color field) since block-level data wins
    // in the renderer.
    design: {
      headingFontFamily: { type: String, default: "" }, // "" = inherit site default
      bodyFontFamily: { type: String, default: "" },
      primaryColor: { type: String, default: "" },
      backgroundColor: { type: String, default: "" },
    },

    seo: {
      metaTitle: { type: String, default: "" },
      metaDescription: { type: String, default: "" },
      ogImage: { type: String, default: "" },
      noIndex: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Page", pageSchema);
