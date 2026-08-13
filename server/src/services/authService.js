const User = require('../models/User');
const AppError = require('../utils/AppError');
const { logActivity } = require('./activityService');

const sanitize = (user) => user.toSafeJSON();

const register = async ({ name, email, password, role, phone }, actor = null) => {
  const exists = await User.findOne({ email });
  if (exists) throw new AppError('An account with that email already exists', 409);

  // Public registration only creates client accounts. Admin-only routes create
  // lawyer/staff/admin.
  const finalRole = actor ? role || 'client' : 'client';

  const user = await User.create({ name, email, password, role: finalRole, phone });
  if (actor) {
    await logActivity({
      user: actor.id,
      action: 'USER_CREATED',
      description: `${actor.name} created user ${user.email} (${user.role})`,
      ipAddress: actor.ip,
    });
  }
  return sanitize(user);
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user) throw new AppError('Invalid email or password', 401);
  if (!user.isActive) throw new AppError('This account is deactivated. Contact an administrator.', 403);
  const ok = await user.comparePassword(password);
  if (!ok) throw new AppError('Invalid email or password', 401);
  return sanitize(user);
};

module.exports = { register, login, sanitize };
