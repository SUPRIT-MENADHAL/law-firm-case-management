const User = require('../models/User');
const LawyerProfile = require('../models/LawyerProfile');
const ClientProfile = require('../models/ClientProfile');
const AppError = require('../utils/AppError');
const { ok, created, fail } = require('../utils/response');
const { createUserSchema, updateUserSchema } = require('../validators/userValidators');
const { logActivity } = require('../services/activityService');
const authService = require('../services/authService');

const validate = (schema, payload) => {
  const r = schema.safeParse(payload);
  if (!r.success) {
    const issues = r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new AppError(`Invalid input — ${issues}`, 422);
  }
  return r.data;
};

const sanitize = (u) => u.toSafeJSON();

exports.list = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search) {
      const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: rx }, { email: rx }];
    }
    const pageN = Math.max(1, parseInt(page, 10) || 1);
    const limitN = Math.min(100, parseInt(limit, 10) || 20);
    const [items, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip((pageN - 1) * limitN).limit(limitN),
      User.countDocuments(filter),
    ]);
    return ok(res, {
      items: items.map(sanitize),
      total,
      page: pageN,
      limit: limitN,
      pages: Math.ceil(total / limitN),
    });
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const u = await User.findById(req.params.id);
    if (!u) return fail(res, 'User not found', 404);
    return ok(res, sanitize(u));
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const data = validate(createUserSchema, req.body);
    const u = await authService.register({ ...data }, { id: req.user.id, name: req.user.name, ip: req.ip });
    return created(res, u, 'User created');
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const data = validate(updateUserSchema, req.body);
    if (data.email) {
      const exists = await User.findOne({ email: data.email, _id: { $ne: req.params.id } });
      if (exists) throw new AppError('Email already in use', 409);
    }
    const u = await User.findById(req.params.id);
    if (!u) return fail(res, 'User not found', 404);
    if (data.password) {
      u.password = data.password;
    }
    if (data.name) u.name = data.name;
    if (data.email) u.email = data.email;
    if (data.phone !== undefined) u.phone = data.phone;
    if (data.profileImage !== undefined) u.profileImage = data.profileImage;
    if (data.isActive !== undefined) u.isActive = data.isActive;
    await u.save();
    await logActivity({
      user: req.user.id,
      action: 'USER_UPDATED',
      description: `${req.user.name} updated user ${u.email}`,
      ipAddress: req.ip,
    });
    return ok(res, sanitize(u), 'User updated');
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const u = await User.findByIdAndDelete(req.params.id);
    if (!u) return fail(res, 'User not found', 404);
    await LawyerProfile.deleteMany({ user: u._id });
    await ClientProfile.deleteMany({ user: u._id });
    await logActivity({
      user: req.user.id,
      action: 'USER_DELETED',
      description: `${req.user.name} deleted user ${u.email}`,
      ipAddress: req.ip,
    });
    return ok(res, null, 'User deleted');
  } catch (err) {
    next(err);
  }
};

exports.setStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;
    if (typeof isActive !== 'boolean') return fail(res, 'isActive boolean is required', 400);
    const u = await User.findByIdAndUpdate(req.params.id, { isActive }, { new: true });
    if (!u) return fail(res, 'User not found', 404);
    await logActivity({
      user: req.user.id,
      action: 'USER_UPDATED',
      description: `${req.user.name} set ${u.email} active=${isActive}`,
      ipAddress: req.ip,
    });
    return ok(res, sanitize(u), 'Status updated');
  } catch (err) {
    next(err);
  }
};
