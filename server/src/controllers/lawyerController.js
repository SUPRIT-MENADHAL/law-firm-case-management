const User = require('../models/User');
const LawyerProfile = require('../models/LawyerProfile');
const AppError = require('../utils/AppError');
const authService = require('../services/authService');
const { ok, created, fail } = require('../utils/response');
const { createLawyerSchema } = require('../validators/userValidators');
const { logActivity } = require('../services/activityService');

const validate = (schema, payload) => {
  const r = schema.safeParse(payload);
  if (!r.success) {
    const issues = r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new AppError(`Invalid input — ${issues}`, 422);
  }
  return r.data;
};

const populateLawyer = (id) =>
  LawyerProfile.findById(id)
    .populate({ path: 'user', select: 'name email phone profileImage isActive' });

const listLawyers = async () => {
  const lawyers = await LawyerProfile.find().populate('user', 'name email phone isActive profileImage');
  return lawyers;
};

exports.list = async (req, res, next) => {
  try {
    const items = await listLawyers();
    return ok(res, items);
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const l = await populateLawyer(req.params.id);
    if (!l) return fail(res, 'Lawyer not found', 404);
    return ok(res, l);
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const data = validate(createLawyerSchema, req.body);
    const user = await authService.register(
      { ...data.user, role: 'lawyer' },
      { id: req.user.id, name: req.user.name, ip: req.ip }
    );
    const profile = await LawyerProfile.create({
      user: user._id,
      barRegistrationNumber: data.barRegistrationNumber,
      specialization: data.specialization || [],
      experience: data.experience || 0,
      officeLocation: data.officeLocation,
      bio: data.bio,
    });
    await logActivity({
      user: req.user.id,
      action: 'LAWYER_CREATED',
      description: `${req.user.name} added lawyer ${user.name}`,
      ipAddress: req.ip,
    });
    return created(res, await populateLawyer(profile._id), 'Lawyer created');
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { barRegistrationNumber, specialization, experience, officeLocation, bio, availabilityStatus, phone } = req.body;
    const p = await LawyerProfile.findById(req.params.id);
    if (!p) return fail(res, 'Lawyer not found', 404);
    if (barRegistrationNumber) p.barRegistrationNumber = barRegistrationNumber;
    if (specialization) p.specialization = specialization;
    if (experience !== undefined) p.experience = experience;
    if (officeLocation) p.officeLocation = officeLocation;
    if (bio) p.bio = bio;
    if (availabilityStatus) p.availabilityStatus = availabilityStatus;
    if (phone) await User.findByIdAndUpdate(p.user, { phone });
    await p.save();
    return ok(res, await populateLawyer(p._id), 'Lawyer updated');
  } catch (err) {
    next(err);
  }
};
