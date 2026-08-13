const User = require('../models/User');
const ClientProfile = require('../models/ClientProfile');
const AppError = require('../utils/AppError');
const authService = require('../services/authService');
const { ok, created, fail } = require('../utils/response');
const { createClientSchema } = require('../validators/userValidators');
const { logActivity } = require('../services/activityService');

const validate = (schema, payload) => {
  const r = schema.safeParse(payload);
  if (!r.success) {
    const issues = r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new AppError(`Invalid input — ${issues}`, 422);
  }
  return r.data;
};

const populate = (id) =>
  ClientProfile.findById(id).populate({ path: 'user', select: 'name email phone isActive profileImage' });

exports.list = async (req, res, next) => {
  try {
    const items = await ClientProfile.find().populate('user', 'name email phone isActive');
    return ok(res, items);
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const c = await populate(req.params.id);
    if (!c) return fail(res, 'Client not found', 404);
    return ok(res, c);
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const data = validate(createClientSchema, req.body);
    const user = await authService.register(
      { ...data.user, role: 'client' },
      { id: req.user.id, name: req.user.name, ip: req.ip }
    );
    const profile = await ClientProfile.create({
      user: user._id,
      address: data.address,
      dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
      emergencyContact: data.emergencyContact,
      occupation: data.occupation,
      notes: data.notes,
    });
    await logActivity({
      user: req.user.id,
      action: 'CLIENT_CREATED',
      description: `${req.user.name} added client ${user.name}`,
      ipAddress: req.ip,
    });
    return created(res, await populate(profile._id), 'Client created');
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const p = await ClientProfile.findById(req.params.id);
    if (!p) return fail(res, 'Client not found', 404);
    const fields = ['address', 'emergencyContact', 'occupation', 'notes'];
    for (const f of fields) {
      if (req.body[f] !== undefined) p[f] = req.body[f];
    }
    if (req.body.dateOfBirth) p.dateOfBirth = new Date(req.body.dateOfBirth);
    if (req.body.phone) await User.findByIdAndUpdate(p.user, { phone: req.body.phone });
    await p.save();
    return ok(res, await populate(p._id), 'Client updated');
  } catch (err) {
    next(err);
  }
};
