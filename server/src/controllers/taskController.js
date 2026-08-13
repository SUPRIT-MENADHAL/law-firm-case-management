const Task = require('../models/Task');
const { loadCaseForUser } = require('../utils/caseAccess');
const AppError = require('../utils/AppError');
const { ok, created, fail } = require('../utils/response');
const { createTaskSchema, updateTaskSchema } = require('../validators/featureValidators');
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

const applyOverdue = (task) => {
  if (task.status === 'completed') return task;
  if (task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'overdue') {
    task.status = 'overdue';
  }
  return task;
};

const scopeFilter = async (user) => {
  if (user.role === 'admin') return {};
  if (user.role === 'lawyer') {
    const Case = require('../models/Case');
    const cases = await Case.find({ assignedLawyer: user.id }).select('_id');
    return { case: { $in: cases.map((c) => c._id) } };
  }
  if (user.role === 'staff') {
    const Case = require('../models/Case');
    const cases = await Case.find({ assignedStaff: user.id }).select('_id');
    return { $or: [{ assignedTo: user.id }, { case: { $in: cases.map((c) => c._id) } }] };
  }
  // client: only their own
  const Case = require('../models/Case');
  const cases = await Case.find({ client: user.id }).select('_id');
  return { case: { $in: cases.map((c) => c._id) } };
};

exports.create = async (req, res, next) => {
  try {
    if (!['admin', 'lawyer'].includes(req.user.role)) return fail(res, 'Forbidden', 403);
    const data = validate(createTaskSchema, req.body);
    req.params.caseId = data.case;
    await loadCaseForUser(req, 'caseId');
    const t = await Task.create({
      ...data,
      case: data.case,
      assignedTo: data.assignedTo,
      assignedBy: req.user.id,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
    });
    await logActivity({
      user: req.user.id,
      action: 'CREATE_TASK',
      caseId: t.case,
      description: `${req.user.name} created task "${t.title}"`,
      ipAddress: req.ip,
    });
    await notificationService.notify({
      recipient: t.assignedTo,
      title: 'New task assigned',
      message: `${req.user.name} assigned you: ${t.title}`,
      type: 'task',
      relatedCase: t.case,
    });
    return created(res, t, 'Task created');
  } catch (err) {
    next(err);
  }
};

exports.list = async (req, res, next) => {
  try {
    const filter = await scopeFilter(req.user);
    if (req.query.case) filter.case = req.query.case;
    if (req.query.status) filter.status = req.query.status;
    let items = await Task.find(filter)
      .populate('case', 'caseNumber title')
      .populate('assignedTo', 'name email')
      .populate('assignedBy', 'name email')
      .sort({ dueDate: 1, createdAt: -1 });
    items = items.map(applyOverdue);
    return ok(res, items);
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const t = await Task.findById(req.params.id)
      .populate('case', 'caseNumber title')
      .populate('assignedTo', 'name email')
      .populate('assignedBy', 'name email');
    if (!t) return fail(res, 'Task not found', 404);
    return ok(res, t);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const data = validate(updateTaskSchema, req.body);
    const t = await Task.findById(req.params.id);
    if (!t) return fail(res, 'Task not found', 404);
    Object.assign(t, data);
    if (data.dueDate) t.dueDate = new Date(data.dueDate);
    await t.save();
    await logActivity({
      user: req.user.id,
      action: 'UPDATE_TASK',
      caseId: t.case,
      description: `${req.user.name} updated task "${t.title}"`,
      ipAddress: req.ip,
    });
    return ok(res, t, 'Task updated');
  } catch (err) {
    next(err);
  }
};

exports.setStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!status) return fail(res, 'status is required', 400);
    const t = await Task.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!t) return fail(res, 'Task not found', 404);
    await logActivity({
      user: req.user.id,
      action: 'UPDATE_TASK',
      caseId: t.case,
      description: `${req.user.name} set status of "${t.title}" to ${status}`,
      ipAddress: req.ip,
    });
    return ok(res, t, 'Status updated');
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const t = await Task.findByIdAndDelete(req.params.id);
    if (!t) return fail(res, 'Task not found', 404);
    await logActivity({
      user: req.user.id,
      action: 'DELETE_TASK',
      caseId: t.case,
      description: `${req.user.name} deleted task "${t.title}"`,
      ipAddress: req.ip,
    });
    return ok(res, null, 'Task deleted');
  } catch (err) {
    next(err);
  }
};
