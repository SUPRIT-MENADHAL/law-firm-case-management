const Case = require('../models/Case');
const User = require('../models/User');
const AppError = require('../utils/AppError');

const generateCaseNumber = async () => {
  const year = new Date().getFullYear();
  const prefix = `CASE-${year}-`;
  // Count cases for this year to allocate the next number.
  const last = await Case.findOne({ caseNumber: { $regex: `^${prefix}` } })
    .sort({ caseNumber: -1 })
    .select('caseNumber');
  let next = 1;
  if (last) {
    const tail = parseInt(last.caseNumber.split('-').pop(), 10);
    if (!Number.isNaN(tail)) next = tail + 1;
  }
  return `${prefix}${String(next).padStart(4, '0')}`;
};

const buildScopeFilter = (user) => {
  if (user.role === 'admin') return {};
  if (user.role === 'lawyer') return { assignedLawyer: user.id };
  if (user.role === 'staff') return { assignedStaff: user.id };
  if (user.role === 'client') return { client: user.id };
  return { _id: null };
};

const listCases = async (user, { page = 1, limit = 10, search, status, caseType, priority, lawyer, client, sort }) => {
  const filter = { ...buildScopeFilter(user) };
  if (status) filter.status = status;
  if (caseType) filter.caseType = caseType;
  if (priority) filter.priority = priority;
  if (lawyer) filter.assignedLawyer = lawyer;
  if (client) filter.client = client;
  if (search) {
    const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { caseNumber: rx },
      { title: rx },
      { opposingParty: rx },
      { courtName: rx },
      { courtLocation: rx },
    ];
  }

  const pageN = Math.max(1, parseInt(page, 10) || 1);
  const limitN = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

  const [items, total] = await Promise.all([
    Case.find(filter)
      .populate('client', 'name email')
      .populate('assignedLawyer', 'name email')
      .populate('assignedStaff', 'name email')
      .sort(sort ? sort : { createdAt: -1 })
      .skip((pageN - 1) * limitN)
      .limit(limitN),
    Case.countDocuments(filter),
  ]);

  return { items, total, page: pageN, limit: limitN, pages: Math.ceil(total / limitN) };
};

const getCaseById = async (id) => Case.findById(id)
  .populate('client', 'name email')
  .populate('assignedLawyer', 'name email')
  .populate('assignedStaff', 'name email')
  .populate('createdBy', 'name email');

const createCase = async (actor, data) => {
  // Validate referenced users
  const client = await User.findById(data.client);
  if (!client || client.role !== 'client') throw new AppError('Client not found', 404);
  if (data.assignedLawyer) {
    const lawyer = await User.findById(data.assignedLawyer);
    if (!lawyer || lawyer.role !== 'lawyer') throw new AppError('Assigned lawyer is not a lawyer', 422);
  }
  if (data.assignedStaff && data.assignedStaff.length) {
    const staffUsers = await User.find({ _id: { $in: data.assignedStaff }, role: 'staff' });
    if (staffUsers.length !== data.assignedStaff.length) {
      throw new AppError('One or more assigned staff are invalid', 422);
    }
  }
  const caseNumber = await generateCaseNumber();
  const created = await Case.create({ ...data, caseNumber, createdBy: actor.id });
  return getCaseById(created._id);
};

const updateCase = async (id, data) => {
  const updated = await Case.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  return getCaseById(updated._id);
};

const assignLawyer = (id, lawyerId) => updateCase(id, { assignedLawyer: lawyerId });
const assignStaff = (id, staffIds) => updateCase(id, { assignedStaff: staffIds });
const updateStatus = (id, status) => updateCase(id, { status });

const deleteCase = (id) => Case.findByIdAndDelete(id);

module.exports = {
  generateCaseNumber,
  buildScopeFilter,
  listCases,
  getCaseById,
  createCase,
  updateCase,
  assignLawyer,
  assignStaff,
  updateStatus,
  deleteCase,
};
