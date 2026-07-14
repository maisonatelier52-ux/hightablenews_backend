const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const Article = require("../models/Article");
const Category = require("../models/Category");
const Author = require("../models/Author");
const Page = require("../models/Page");
const Subscriber = require("../models/Subscriber");
const ActivityLog = require("../models/ActivityLog");

function lastNDays(n) {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    days.push(d);
  }
  return days;
}

function countPerDay(days, docs, dateField = "createdAt") {
  return days.map((day) => {
    const next = new Date(day);
    next.setDate(next.getDate() + 1);
    return docs.filter((doc) => {
      const t = new Date(doc[dateField]).getTime();
      return t >= day.getTime() && t < next.getTime();
    }).length;
  });
}

// @desc    Aggregate dashboard stats: totals + last-14-day chart series
// @route   GET /api/admin/dashboard/stats
// @access  Private (admin)
const getDashboardStats = asyncHandler(async (req, res) => {
  const days = lastNDays(14);
  const since = days[0];

  const [
    totalArticles,
    publishedArticles,
    totalCategories,
    totalAuthors,
    totalPages,
    totalSubscribers,
    recentArticles,
    recentSubscribers,
  ] = await Promise.all([
    Article.countDocuments(),
    Article.countDocuments({ status: "published" }),
    Category.countDocuments(),
    Author.countDocuments(),
    Page.countDocuments(),
    Subscriber.countDocuments({ status: "subscribed" }),
    Article.find({ status: "published", date: { $gte: since } }).select("date"),
    Subscriber.find({ createdAt: { $gte: since } }).select("createdAt"),
  ]);

  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const publishedThisWeek = await Article.countDocuments({ status: "published", date: { $gte: weekAgo } });

  return sendSuccess(res, {
    data: {
      totals: {
        articles: totalArticles,
        publishedArticles,
        publishedThisWeek,
        categories: totalCategories,
        authors: totalAuthors,
        pages: totalPages,
        subscribers: totalSubscribers,
      },
      chart: {
        labels: days.map((d) => d.toISOString().slice(0, 10)),
        articlesPublishedPerDay: countPerDay(days, recentArticles, "date"),
        subscribersPerDay: countPerDay(days, recentSubscribers, "createdAt"),
      },
    },
  });
});

// @desc    Recent activity feed
// @route   GET /api/admin/dashboard/activity
// @access  Private (admin)
const getRecentActivity = asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 12, 50);
  const activity = await ActivityLog.find().sort({ createdAt: -1 }).limit(limit);
  return sendSuccess(res, { data: activity });
});

module.exports = { getDashboardStats, getRecentActivity };
