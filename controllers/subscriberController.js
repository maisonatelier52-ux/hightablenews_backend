const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { sendSuccess } = require("../utils/apiResponse");
const Subscriber = require("../models/Subscriber");
const { logActivity } = require("../utils/activityLogger");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// @desc    Subscribe to the newsletter (header modal, sidebar widget, footer, CMS pages...)
// @route   POST /api/subscribers
// @access  Public
const subscribe = asyncHandler(async (req, res) => {
  const { email, source } = req.body;

  if (!email || !EMAIL_RE.test(String(email).trim())) {
    throw new ApiError(400, "Please enter a valid email address");
  }

  const normalized = String(email).trim().toLowerCase();
  const ip = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.socket?.remoteAddress;

  const existing = await Subscriber.findOne({ email: normalized });
  if (existing) {
    if (existing.status === "unsubscribed") {
      existing.status = "subscribed";
      existing.source = source || existing.source;
      await existing.save();
      return sendSuccess(res, { message: "Welcome back! You're subscribed again.", data: existing });
    }
    // Already an active subscriber — respond success anyway (idempotent),
    // so the UI can show one consistent "you're subscribed" message.
    return sendSuccess(res, { message: "You're already subscribed — thanks for being here!", data: existing });
  }

  const subscriber = await Subscriber.create({
    email: normalized,
    source: ["header", "sidebar", "footer", "page"].includes(source) ? source : "other",
    ip,
  });

  await logActivity({
    type: "subscriber.joined",
    message: `${normalized} subscribed to the newsletter`,
    actorName: "Reader",
    entityId: subscriber._id,
    entityType: "Subscriber",
    meta: { source: subscriber.source },
  });

  return sendSuccess(res, { statusCode: 201, message: "Subscribed successfully! Please check your inbox.", data: subscriber });
});

// @desc    List all subscribers (admin)
// @route   GET /api/admin/subscribers
// @access  Private (admin)
const getAllSubscribers = asyncHandler(async (req, res) => {
  const { search, status, page = 1, limit = 50 } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (search) filter.email = { $regex: search, $options: "i" };

  const skip = (Number(page) - 1) * Number(limit);
  const [subscribers, total] = await Promise.all([
    Subscriber.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Subscriber.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    data: subscribers,
    meta: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) || 1 },
  });
});

// @desc    Subscriber stats (admin) — total count + growth over the last 14 days
// @route   GET /api/admin/subscribers/stats
// @access  Private (admin)
const getSubscriberStats = asyncHandler(async (req, res) => {
  const total = await Subscriber.countDocuments({ status: "subscribed" });

  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    days.push(d);
  }

  const since = days[0];
  const recent = await Subscriber.find({ createdAt: { $gte: since } }).select("createdAt");

  const perDay = days.map((day) => {
    const next = new Date(day);
    next.setDate(next.getDate() + 1);
    return recent.filter((s) => s.createdAt >= day && s.createdAt < next).length;
  });

  return sendSuccess(res, {
    data: {
      total,
      labels: days.map((d) => d.toISOString().slice(0, 10)),
      perDay,
    },
  });
});

// @desc    Remove a subscriber (admin)
// @route   DELETE /api/admin/subscribers/:id
// @access  Private (admin)
const deleteSubscriber = asyncHandler(async (req, res) => {
  const subscriber = await Subscriber.findById(req.params.id);
  if (!subscriber) throw new ApiError(404, "Subscriber not found");
  await subscriber.deleteOne();
  return sendSuccess(res, { message: "Subscriber removed" });
});

module.exports = { subscribe, getAllSubscribers, getSubscriberStats, deleteSubscriber };
