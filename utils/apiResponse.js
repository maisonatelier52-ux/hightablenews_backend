/**
 * Standard, consistent API response shape used across every controller:
 *   { success, message, data }
 */
function sendSuccess(res, { statusCode = 200, message = "Success", data = null, meta } = {}) {
  const payload = { success: true, message, data };
  if (meta) payload.meta = meta;
  return res.status(statusCode).json(payload);
}

function sendError(res, { statusCode = 500, message = "Something went wrong", errors } = {}) {
  const payload = { success: false, message, data: null };
  if (errors) payload.errors = errors;
  return res.status(statusCode).json(payload);
}

module.exports = { sendSuccess, sendError };
