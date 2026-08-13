const User = require('../models/User');
const Case = require('../models/Case');
const Hearing = require('../models/Hearing');
const Task = require('../models/Task');
const Document = require('../models/Document');
const { ok } = require('../utils/response');

const within = async (Model, filter) => Model.countDocuments(filter);

exports.admin = async (req, res, next) => {
  try {
    const [users, lawyers, staff, clients, totalCases, activeCases, closedCases, upcomingHearings, pendingTasks] =
      await Promise.all([
        within(User, {}),
        within(User, { role: 'lawyer' }),
        within(User, { role: 'staff' }),
        within(User, { role: 'client' }),
        within(Case, {}),
        within(Case, { status: { $in: ['open', 'in_progress', 'hearing_scheduled'] } }),
        within(Case, { status: 'closed' }),
        within(Hearing, { date: { $gte: new Date() } }),
        within(Task, { status: { $in: ['todo', 'in_progress'] } }),
      ]);

    const [byStatus, byType, byPriority, byLawyer] = await Promise.all([
      Case.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Case.aggregate([{ $group: { _id: '$caseType', count: { $sum: 1 } } }]),
      Case.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
      Case.aggregate([{ $match: { assignedLawyer: { $ne: null } } }, { $group: { _id: '$assignedLawyer', count: { $sum: 1 } } }]),
    ]);

    // Populate lawyer names
    const lawyerIds = byLawyer.map((b) => b._id);
    const lawyerDocs = await User.find({ _id: { $in: lawyerIds } }).select('name');
    const nameMap = new Map(lawyerDocs.map((l) => [l._id.toString(), l.name]));
    const byLawyerWithNames = byLawyer.map((b) => ({ _id: b._id, name: nameMap.get(b._id.toString()), count: b.count }));

    const monthlyAgg = await Case.aggregate([
      {
        $group: {
          _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.y': 1, '_id.m': 1 } },
      { $limit: 12 },
    ]);
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthly = monthlyAgg.map((m) => ({
      label: `${monthNames[m._id.m - 1]} ${m._id.y}`,
      count: m.count,
    }));

    return ok(res, {
      counts: { users, lawyers, staff, clients, totalCases, activeCases, closedCases, upcomingHearings, pendingTasks },
      charts: { byStatus, byType, byPriority, byLawyer: byLawyerWithNames, monthly },
    });
  } catch (err) {
    next(err);
  }
};

const lawyerScope = async (userId) => {
  const cases = await Case.find({ assignedLawyer: userId }).select('_id');
  return cases.map((c) => c._id);
};

exports.lawyer = async (req, res, next) => {
  try {
    const caseIds = await lawyerScope(req.user.id);
    const [assignedCases, activeCases, upcomingHearings, pendingTasks, overdueTasks, recentDocuments] = await Promise.all([
      within(Case, { assignedLawyer: req.user.id }),
      within(Case, { assignedLawyer: req.user.id, status: { $in: ['open', 'in_progress', 'hearing_scheduled'] } }),
      within(Hearing, { case: { $in: caseIds }, date: { $gte: new Date() } }),
      within(Task, { case: { $in: caseIds }, status: { $in: ['todo', 'in_progress'] } }),
      within(Task, { case: { $in: caseIds }, status: 'overdue' }),
      Document.find({ case: { $in: caseIds } })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('case', 'caseNumber title'),
    ]);
    return ok(res, { assignedCases, activeCases, upcomingHearings, pendingTasks, overdueTasks, recentDocuments });
  } catch (err) {
    next(err);
  }
};

exports.staff = async (req, res, next) => {
  try {
    const cases = await Case.find({ assignedStaff: req.user.id }).select('_id');
    const caseIds = cases.map((c) => c._id);
    const [assignedCases, upcomingHearings, pendingTasks] = await Promise.all([
      within(Case, { assignedStaff: req.user.id }),
      within(Hearing, { case: { $in: caseIds }, date: { $gte: new Date() } }),
      within(Task, { assignedTo: req.user.id, status: { $in: ['todo', 'in_progress'] } }),
    ]);
    return ok(res, { assignedCases, upcomingHearings, pendingTasks });
  } catch (err) {
    next(err);
  }
};

exports.client = async (req, res, next) => {
  try {
    const [myCases, upcomingHearings, recentDocuments] = await Promise.all([
      Case.find({ client: req.user.id })
        .populate('assignedLawyer', 'name email')
        .sort({ createdAt: -1 })
        .limit(20),
      Hearing.find({ case: { $in: await Case.find({ client: req.user.id }).distinct('_id') }, date: { $gte: new Date() } })
        .populate('case', 'caseNumber title')
        .sort({ date: 1 })
        .limit(10),
      Document.find({ case: { $in: await Case.find({ client: req.user.id }).distinct('_id') }, visibility: 'client_visible' })
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('case', 'caseNumber title'),
    ]);
    return ok(res, { myCases, upcomingHearings, recentDocuments });
  } catch (err) {
    next(err);
  }
};
