const mongoose = require("mongoose");

const subscriberSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email address"],
      index: true,
    },
    // Where the signup happened, so the admin can see which widget is
    // driving subscriptions (header modal, homepage sidebar widget, footer,
    // a CMS page's newsletter block, etc.).
    source: {
      type: String,
      enum: ["header", "sidebar", "footer", "page", "other"],
      default: "other",
    },
    status: { type: String, enum: ["subscribed", "unsubscribed"], default: "subscribed" },
    ip: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Subscriber", subscriberSchema);
