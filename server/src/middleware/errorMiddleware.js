const AppError = require('../utils/AppError');

const devError = (err, res) =>
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message,
    stack: err.stack,
  });

const prodError = (err, res) =>
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.isOperational ? err.message : 'Something went wrong',
  });

const handleCastError = (err) =>
  new AppError(`Invalid ${err.path}: ${err.value}`, 400);

const handleDuplicateField = (err) => {
  const field = Object.keys(err.keyValue || {})[0] || 'field';
  return new AppError(`Duplicate value for ${field}`, 409);
};

const handleValidationError = (err) => {
  const errors = Object.values(err.errors || {}).map((e) => e.message);
  return new AppError(`Invalid input: ${errors.join('; ')}`, 422);
};

const handleJWT = () => new AppError('Invalid or expired token', 401);

// eslint-disable-next-line no-unused-vars
module.exports = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  if (process.env.NODE_ENV === 'production') {
    let error = { ...err, message: err.message, name: err.name };
    if (err.name === 'CastError') error = handleCastError(err);
    if (err.code === 11000) error = handleDuplicateField(err);
    if (err.name === 'ValidationError') error = handleValidationError(err);
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') error = handleJWT();
    return prodError(error, res);
  }
  return devError(err, res);
};
