const jwt = require('jsonwebtoken');
const env = require('../config/env');
const authService = require('../services/authService');
const User = require('../models/User');
const { ok, created, fail } = require('../utils/response');
const AppError = require('../utils/AppError');
const { logActivity } = require('../services/activityService');
const {
  registerSchema,
  loginSchema,
  changePasswordSchema,
  updateProfileSchema,
} = require('../validators/authValidators');

const sign = (user) =>
  jwt.sign({ id: user._id.toString(), role: user.role, email: user.email }, env.jwtSecret, {
    expiresIn: '7d',
  });

const validate = (schema, payload) => {
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new AppError(`Invalid input — ${issues}`, 422);
  }
  return parsed.data;
};

exports.register = async (req, res, next) => {
  try {
    const data = validate(registerSchema, req.body);
    // Public registration is always client; admin-only routes pass an actor to
    // allow privileged user creation.
    const user = await authService.register({ ...data, role: 'client' });
    const token = sign(user);
    return created(res, { user, token }, 'Account created');
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const data = validate(loginSchema, req.body);
    const user = await authService.login(data);
    const token = sign(user);
    await logActivity({
      user: user._id,
      action: 'LOGIN',
      description: `${user.name} logged in`,
      ipAddress: req.ip,
    });
    return ok(res, { user, token }, 'Logged in');
  } catch (err) {
    next(err);
  }
};

exports.logout = async (req, res, next) => {
  try {
    if (req.user) {
      await logActivity({
        user: req.user.id,
        action: 'LOGOUT',
        description: `${req.user.name} logged out`,
        ipAddress: req.ip,
      });
    }
    return ok(res, null, 'Logged out');
  } catch (err) {
    next(err);
  }
};

exports.me = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return fail(res, 'User not found', 404);
    return ok(res, user.toSafeJSON());
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const data = validate(updateProfileSchema, req.body);
    const user = await User.findByIdAndUpdate(req.user.id, data, {
      new: true,
      runValidators: true,
    });
    await logActivity({
      user: req.user.id,
      action: 'USER_UPDATED',
      description: `${user.name} updated their profile`,
      ipAddress: req.ip,
    });
    return ok(res, user.toSafeJSON(), 'Profile updated');
  } catch (err) {
    next(err);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const data = validate(changePasswordSchema, req.body);
    const user = await User.findById(req.user.id).select('+password');
    if (!(await user.comparePassword(data.currentPassword))) {
      throw new AppError('Current password is incorrect', 401);
    }
    user.password = data.newPassword;
    await user.save();
    await logActivity({
      user: req.user.id,
      action: 'PASSWORD_CHANGED',
      description: `${user.name} changed their password`,
      ipAddress: req.ip,
    });
    return ok(res, null, 'Password updated');
  } catch (err) {
    next(err);
  }
};
