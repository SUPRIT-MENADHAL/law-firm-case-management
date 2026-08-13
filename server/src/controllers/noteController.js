const Note = require('../models/Note');
const { loadCaseForUser } = require('../utils/caseAccess');
const AppError = require('../utils/AppError');
const { ok, created, fail } = require('../utils/response');
const { createNoteSchema, updateNoteSchema } = require('../validators/featureValidators');
const { logActivity } = require('../services/activityService');

const validate = (schema, payload) => {
  const r = schema.safeParse(payload);
  if (!r.success) {
    const issues = r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new AppError(`Invalid input — ${issues}`, 422);
  }
  return r.data;
};

const visibilityFilter = (user) => {
  if (user.role === 'client') return { visibility: 'client_visible' };
  return {};
};

exports.create = async (req, res, next) => {
  try {
    if (!['admin', 'lawyer'].includes(req.user.role)) return fail(res, 'Only admins and lawyers can create notes', 403);
    const data = validate(createNoteSchema, req.body);
    req.params.caseId = data.case;
    await loadCaseForUser(req, 'caseId');
    const n = await Note.create({ ...data, case: data.case, author: req.user.id });
    await logActivity({
      user: req.user.id,
      action: 'CREATE_NOTE',
      caseId: n.case,
      description: `${req.user.name} added a note to ${req.case.caseNumber}`,
      ipAddress: req.ip,
    });
    return created(res, n, 'Note added');
  } catch (err) {
    next(err);
  }
};

exports.listForCase = async (req, res, next) => {
  try {
    await loadCaseForUser(req, 'caseId');
    const filter = { case: req.case._id, ...visibilityFilter(req.user) };
    const items = await Note.find(filter)
      .populate('author', 'name email role')
      .sort({ createdAt: -1 });
    return ok(res, items);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const data = validate(updateNoteSchema, req.body);
    const n = await Note.findById(req.params.id);
    if (!n) return fail(res, 'Note not found', 404);
    if (n.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return fail(res, 'Cannot edit a note you did not author', 403);
    }
    Object.assign(n, data);
    await n.save();
    return ok(res, n, 'Note updated');
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const n = await Note.findByIdAndDelete(req.params.id);
    if (!n) return fail(res, 'Note not found', 404);
    return ok(res, null, 'Note deleted');
  } catch (err) {
    next(err);
  }
};
