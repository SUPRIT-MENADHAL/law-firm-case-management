const Hearing = require('../models/Hearing');
const { loadCaseForUser } = require('../utils/caseAccess');
const AppError = require('../utils/AppError');
const { ok, created, fail } = require('../utils/response');
const {
  createHearingSchema,
  updateHearingSchema,
} = require('../validators/featureValidators');
const { logActivity } = require('../services/activityService');
const notificationService = require('../services/notificationService');

const validate = (schema, payload) => {
  const r = schema.safeParse(payload);
  if (!r.success) {
    const issues = r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new AppError(`Invalid input — ${issues}`, 422);
  }
  return r.data;
};

const canManage = (role) => ['admin', 'lawyer', 'staff'].includes(role);

exports.create = async (req, res, next) => {
  try {
    if (!canManage(req.user.role)) return fail(res, 'Forbidden', 403);
    const data = validate(createHearingSchema, req.body);
    await loadCaseForUser(req, 'caseId');
    const h = await Hearing.create({ ...data, case: data.case, date: new Date(data.date), createdBy: req.user.id });
    await logActivity({
      user: req.user.id,
      action: 'CREATE_HEARING',
      caseId: req.case._id,
      description: `${req.user.name} scheduled a hearing on ${h.date.toISOString().slice(0, 10)} for ${req.case.caseNumber}`,
      ipAddress: req.ip,
    });
    // Notify the client
    if (req.case.client) {
      await notificationService.notify({
        recipient: req.case.client._id,
        title: 'New hearing scheduled',
        message: `A hearing was scheduled for ${req.case.caseNumber} on ${h.date.toISOString().slice(0, 10)}`,
        type: 'hearing',
        relatedCase: req.case._id,
      });
    }
    return created(res, h, 'Hearing scheduled');
  } catch (err) {
    next(err);
  }
};

exports.list = async (req, res, next) => {
  try {
    const { case: caseId, upcoming } = req.query;
    const filter = {};
    if (caseId) filter.case = caseId;
    if (upcoming === 'true') filter.date = { $gte: new Date() };

    // Permission scoping
    if (req.user.role === 'client') filter.$or = [];
    if (req.user.role !== 'admin') {
      // Resolve cases this user is allowed to see, then intersect
      const Case = require('../models/Case');
      const allowed = await Case.find({
        $or: [
          req.user.role === 'lawyer' ? { assignedLawyer: req.user.id } : null,
          req.user.role === 'staff' ? { assignedStaff: req.user.id } : null,
          req.user.role === 'client' ? { client: req.user.id } : null,
        ].filter(Boolean),
      }).select('_id');
      const ids = allowed.map((c) => c._id);
      filter.case = filter.case ? { _id: filter.case, $in: ids } : { $in: ids };
    }
    const items = await Hearing.find(filter)
      .populate('case', 'caseNumber title')
      .sort({ date: 1 });
    return ok(res, items);
  } catch (err) {
    next(err);
  }
};

exports.listForCase = async (req, res, next) => {
  try {
    await loadCaseForUser(req, 'caseId');
    const items = await Hearing.find({ case: req.case._id }).sort({ date: 1 });
    return ok(res, items);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    if (!canManage(req.user.role)) return fail(res, 'Forbidden', 403);
    const data = validate(updateHearingSchema, req.body);
    const h = await Hearing.findById(req.params.id);
    if (!h) return fail(res, 'Hearing not found', 404);
    // Authorize via case
    req.params.caseId = h.case.toString();
    await loadCaseForUser(req, 'caseId');
    Object.assign(h, data);
    if (data.date) h.date = new Date(data.date);
    if (data.nextHearingDate) h.nextHearingDate = new Date(data.nextHearingDate);
    await h.save();
    await logActivity({
      user: req.user.id,
      action: 'UPDATE_HEARING',
      caseId: h.case,
      description: `${req.user.name} updated a hearing for ${req.case.caseNumber}`,
      ipAddress: req.ip,
    });
    return ok(res, h, 'Hearing updated');
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    if (!canManage(req.user.role)) return fail(res, 'Forbidden', 403);
    const h = await Hearing.findById(req.params.id);
    if (!h) return fail(res, 'Hearing not found', 404);
    await h.deleteOne();
    await logActivity({
      user: req.user.id,
      action: 'DELETE_HEARING',
      caseId: h.case,
      description: `${req.user.name} deleted a hearing`,
      ipAddress: req.ip,
    });
    return ok(res, null, 'Hearing deleted');
  } catch (err) {
    next(err);
  }
};
