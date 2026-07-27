const Article = require("../models/Article");

/**
 * Finds every article whose status is "scheduled" and whose scheduledFor
 * date/time has already passed, and flips it to "published".
 *
 * Called from two places so a scheduled article always goes live exactly
 * on time regardless of traffic patterns:
 *   1. A recurring timer in server.js (checks every minute) — this is
 *      what actually publishes an article even if nobody hits the site
 *      the moment it's due.
 *   2. Defensively at the top of every public article read in
 *      articleController.js — a safety net so a visitor never sees a
 *      stale "not found" for an article whose time has come, even if the
 *      timer hasn't ticked yet or the process only just started.
 *
 * Uses updateMany (not .save()) so it stays cheap even with many due
 * articles at once; isPublished is set explicitly here since Mongoose's
 * pre("save") hook that normally keeps it in sync doesn't run for
 * updateMany.
 */
async function publishDueScheduledArticles() {
  try {
    const now = new Date();
    const result = await Article.updateMany(
      { status: "scheduled", scheduledFor: { $lte: now } },
      { $set: { status: "published", isPublished: true } }
    );
    return result?.modifiedCount || 0;
  } catch (err) {
    // Never let a scheduling sweep crash the request/timer that called it.
    console.error("publishDueScheduledArticles failed:", err.message);
    return 0;
  }
}

module.exports = { publishDueScheduledArticles };