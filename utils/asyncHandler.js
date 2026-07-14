/**
 * Wraps an async controller/middleware function so any thrown error or
 * rejected promise is forwarded to next(), removing the need for
 * try/catch blocks inside every controller.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
