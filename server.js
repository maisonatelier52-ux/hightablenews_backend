require("dotenv").config();

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");

const connectDB = require("./config/db");
const routes = require("./routes/index");
const errorHandler = require("./middleware/errorHandler");
const notFound = require("./middleware/notFound");
const { publishDueScheduledArticles } = require("./utils/scheduledPublisher");

const app = express();

// ─── Database ────────────────────────────────────────────────────────────
connectDB();

// ─── Core middleware ─────────────────────────────────────────────────────
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

if (process.env.NODE_ENV !== "test") {
  app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
}

// ─── CORS ────────────────────────────────────────────────────────────────
// Reads a comma-separated list of allowed origins from CORS_ORIGINS so the
// same backend can serve the separate admin-panel and user-site frontends.
const allowedOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser tools (curl/Postman) with no Origin header, and
      // any origin explicitly whitelisted in CORS_ORIGINS.
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);

// ─── Rate limiting ───────────────────────────────────────────────────────
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// ─── Routes ──────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ success: true, message: "HighTableNews API is running", data: { docs: "/api/health" } });
});

app.use("/api", routes);

// ─── 404 + error handler (must be last) ─────────────────────────────────
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
});

// ─── Scheduled article publisher ─────────────────────────────────────────
// Every minute, promote any article whose status is "scheduled" and whose
// scheduledFor date/time has arrived to "published". Runs independently of
// site traffic (the article controller also does this defensively on every
// public read — see utils/scheduledPublisher.js — but this timer is what
// guarantees it happens even if nobody visits the site at that exact
// moment).
const SCHEDULED_PUBLISH_INTERVAL_MS = 60 * 1000;
setInterval(() => {
  publishDueScheduledArticles();
}, SCHEDULED_PUBLISH_INTERVAL_MS);

module.exports = app;