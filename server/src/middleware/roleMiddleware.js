const AppError = require('../utils/AppError');

/**
 * Factory: returns a middleware that allows only the listed roles.
 * Use: router.get('/', authMiddleware, roleMiddleware(['admin']))
 */
const roleMiddleware = (...allowed) => (req, res, next) => {
  if (!req.user) return next(new AppError('Authentication required', 401));
  if (!allowed.includes(req.user.role)) {
    return next(new AppError('You do not have permission to perform this action', 403));
  }
  return next();
};

module.exports = roleMiddleware;
