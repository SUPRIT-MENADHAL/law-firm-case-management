/**
 * Operational AppError. Every controller throws one of these for predictable
 * error responses. The errorMiddleware formats them as the standard
 * { success, message, data? } envelope.
 */
class AppError extends Error {
  constructor(message, statusCode = 500, details) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.details = details;
    this.isOperational = true;
  }
}

module.exports = AppError;
