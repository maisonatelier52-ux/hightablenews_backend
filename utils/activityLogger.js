const ActivityLog = require("../models/ActivityLog");

/**
 * Fire-and-forget activity logger. Never throws — logging a dashboard
 * event should never break the primary request it's attached to.
 *
 * @param {Object} opts
 * @param {string} opts.type - one of ActivityLog's enum values
 * @param {string} opts.message - human readable summary, e.g. `published "My Title"`
 * @param {Object} [opts.req] - the current request, used to pull req.admin
 * @param {string} [opts.actorName] - override the actor's display name
 * @param {string} [opts.entityId]
 * @param {string} [opts.entityType]
 * @param {Object} [opts.meta]
 */
async function logActivity({ type, message, req, actorName, entityId, entityType, meta }) {
  try {
    const admin = req?.admin;
    await ActivityLog.create({
      type,
      message,
      actorName: actorName || admin?.name || admin?.email || "Admin",
      actor: admin?._id,
      entityId,
      entityType,
      meta,
    });
  } catch (err) {
    // Swallow errors — logging must never break the calling request.
    console.error("logActivity failed:", err.message);
  }
}

module.exports = { logActivity };
