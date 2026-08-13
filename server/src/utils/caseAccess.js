const Case = require('../models/Case');
const AppError = require('../utils/AppError');

/**
 * Resolve the case referenced by `caseId` (or the `case` field on `req.params`)
 * and enforce that the authenticated user has access to it.
 *
 * Admin: all cases.
 * Lawyer: cases where they are assignedLawyer.
 * Staff: cases where they are in assignedStaff.
 * Client: cases where they are the client.
 *
 * Mutates the request by attaching the populated case to `req.case` on
 * success.
 */
const loadCaseForUser = async (req, expectedIdField = 'caseId') => {
  const id = req.params[expectedIdField] || req.params.id;
  if (!id) throw new AppError('Case id missing', 400);
  const found = await Case.findById(id)
    .populate('client', 'name email')
    .populate('assignedLawyer', 'name email')
    .populate('assignedStaff', 'name email')
    .populate('createdBy', 'name email');
  if (!found) throw new AppError('Case not found', 404);

  const { id: userId, role } = req.user;
  const isAssignedLawyer = found.assignedLawyer?._id?.toString() === userId;
  const isAssignedStaff = (found.assignedStaff || []).some(
    (s) => s._id?.toString() === userId
  );
  const isClient = found.client?._id?.toString() === userId;

  const allowed =
    role === 'admin' || isAssignedLawyer || isAssignedStaff || isClient;
  if (!allowed) throw new AppError('You do not have access to this case', 403);

  req.case = found;
  return found;
};

const isCaseMember = (caseDoc, user) => {
  if (user.role === 'admin') return true;
  if (user.role === 'lawyer' && caseDoc.assignedLawyer?._id?.toString() === user.id) return true;
  if (user.role === 'staff' && (caseDoc.assignedStaff || []).some((s) => s._id?.toString() === user.id))
    return true;
  if (user.role === 'client' && caseDoc.client?._id?.toString() === user.id) return true;
  return false;
};

module.exports = { loadCaseForUser, isCaseMember };
