const caseService = require('../services/caseService');
const { logActivity } = require('../services/activityService');
const notificationService = require('../services/notificationService');
const AppError = require('../utils/AppError');
const { ok, created, fail } = require('../utils/response');
const {
  createCaseSchema,
  updateCaseSchema,
  listCasesSchema,
} = require('../validators/caseValidators');
const { isCaseMember } = require('../utils/caseAccess');
const Case = require('../models/Case');

const validate = (schema, payload) => {
  const r = schema.safeParse(payload);
  if (!r.success) {
    const issues = r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new AppError(`Invalid input — ${issues}`, 422);
  }
  return r.data;
};

exports.list = async (req, res, next) => {
  try {
    const query = validate(listCasesSchema, req.query);
    const result = await caseService.listCases(req.user, query);
    return ok(res, result, 'Cases retrieved');
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const c = await caseService.getCaseById(req.params.id);
    if (!c) return fail(res, 'Case not found', 404);
    if (!isCaseMember(c, req.user)) {
      return fail(res, 'You do not have access to this case', 403);
    }
    return ok(res, c);
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const data = validate(createCaseSchema, req.body);
    const c = await caseService.createCase(req.user, data);
    await logActivity({
      user: req.user.id,
      action: 'CREATE_CASE',
      caseId: c._id,
      description: `${req.user.name} created case ${c.caseNumber}`,
      ipAddress: req.ip,
    });
    if (c.assignedLawyer) {
      await notificationService.notify({
        recipient: c.assignedLawyer._id,
        title: 'New case assigned',
        message: `You have been assigned to ${c.caseNumber} — ${c.title}`,
        type: 'case',
        relatedCase: c._id,
      });
    }
    return created(res, c, 'Case created');
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const existing = await caseService.getCaseById(req.params.id);
    if (!existing) return fail(res, 'Case not found', 404);
    const allowedRoles = ['admin', 'lawyer'];
    if (!allowedRoles.includes(req.user.role) || (req.user.role === 'lawyer' && existing.assignedLawyer?._id?.toString() !== req.user.id)) {
      return fail(res, 'You cannot update this case', 403);
    }
    const data = validate(updateCaseSchema, req.body);
    const c = await caseService.updateCase(req.params.id, data);
    await logActivity({
      user: req.user.id,
      action: 'UPDATE_CASE',
      caseId: c._id,
      description: `${req.user.name} updated case ${c.caseNumber}`,
      ipAddress: req.ip,
    });
    return ok(res, c, 'Case updated');
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const removed = await caseService.deleteCase(req.params.id);
    if (!removed) return fail(res, 'Case not found', 404);
    await logActivity({
      user: req.user.id,
      action: 'DELETE_CASE',
      description: `${req.user.name} deleted case ${removed.caseNumber}`,
      ipAddress: req.ip,
    });
    return ok(res, null, 'Case deleted');
  } catch (err) {
    next(err);
  }
};

exports.setStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!status) return fail(res, 'status is required', 400);
    const c = await caseService.updateStatus(req.params.id, status);
    await logActivity({
      user: req.user.id,
      action: 'UPDATE_CASE',
      caseId: c._id,
      description: `${req.user.name} changed status of ${c.caseNumber} to ${status}`,
      ipAddress: req.ip,
    });
    if (c.client) {
      await notificationService.notify({
        recipient: c.client._id,
        title: 'Case status updated',
        message: `${c.caseNumber} is now "${status.replace('_', ' ')}"`,
        type: 'case',
        relatedCase: c._id,
      });
    }
    return ok(res, c, 'Status updated');
  } catch (err) {
    next(err);
  }
};

exports.assignLawyer = async (req, res, next) => {
  try {
    const { lawyerId } = req.body;
    if (!lawyerId) return fail(res, 'lawyerId is required', 400);
    const c = await caseService.assignLawyer(req.params.id, lawyerId);
    await logActivity({
      user: req.user.id,
      action: 'LAWYER_ASSIGNED',
      caseId: c._id,
      description: `${req.user.name} assigned ${c.assignedLawyer?.name} to ${c.caseNumber}`,
      ipAddress: req.ip,
    });
    await notificationService.notify({
      recipient: c.assignedLawyer._id,
      title: 'New case assigned',
      message: `You have been assigned to ${c.caseNumber} — ${c.title}`,
      type: 'case',
      relatedCase: c._id,
    });
    return ok(res, c, 'Lawyer assigned');
  } catch (err) {
    next(err);
  }
};

exports.assignStaff = async (req, res, next) => {
  try {
    const { staffIds } = req.body;
    if (!Array.isArray(staffIds)) return fail(res, 'staffIds must be an array', 400);
    const c = await caseService.assignStaff(req.params.id, staffIds);
    await logActivity({
      user: req.user.id,
      action: 'STAFF_ASSIGNED',
      caseId: c._id,
      description: `${req.user.name} updated staff on ${c.caseNumber}`,
      ipAddress: req.ip,
    });
    for (const sId of staffIds) {
      // eslint-disable-next-line no-await-in-loop
      await notificationService.notify({
        recipient: sId,
        title: 'Added to case',
        message: `You have been added to ${c.caseNumber} — ${c.title}`,
        type: 'case',
        relatedCase: c._id,
      });
    }
    return ok(res, c, 'Staff assigned');
  } catch (err) {
    next(err);
  }
};

exports.myCases = async (req, res, next) => {
  try {
    const result = await caseService.listCases(req.user, { limit: 100 });
    return ok(res, result);
  } catch (err) {
    next(err);
  }
};

exports.getRaw = Case; // exposed for AI service
