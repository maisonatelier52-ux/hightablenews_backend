/**
 * Custom error class carrying an HTTP status code so the central error
 * handler can respond with the right code/message instead of a generic 500.
 */
class ApiError extends Error {
  constructor(statusCode, message, errors = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApiError;
