const Activity = require('../models/Activity');
const { ok } = require('../utils/response');
const { isCaseMember } = require('../utils/caseAccess');
const Case = require('../models/Case');

exports.list = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Forbidden' });
    const { page = 1, limit = 50, case: caseId, user, action } = req.query;
    const filter = {};
    if (caseId) filter.case = caseId;
    if (user) filter.user = user;
    if (action) filter.action = action;
    const pageN = Math.max(1, parseInt(page, 10) || 1);
    const limitN = Math.min(200, parseInt(limit, 10) || 50);
    const [items, total] = await Promise.all([
      Activity.find(filter)
        .populate('user', 'name email role')
        .populate('case', 'caseNumber title')
        .sort({ createdAt: -1 })
        .skip((pageN - 1) * limitN)
        .limit(limitN),
      Activity.countDocuments(filter),
    ]);
    return ok(res, { items, total, page: pageN, limit: limitN, pages: Math.ceil(total / limitN) });
  } catch (err) {
    next(err);
  }
};

exports.listForCase = async (req, res, next) => {
  try {
    const c = await Case.findById(req.params.caseId);
    if (!c) return res.status(404).json({ success: false, message: 'Case not found' });
    if (!isCaseMember(c, req.user)) return res.status(403).json({ success: false, message: 'Forbidden' });
    const items = await Activity.find({ case: c._id })
      .populate('user', 'name email role')
      .sort({ createdAt: -1 })
      .limit(200);
    return ok(res, items);
  } catch (err) {
    next(err);
  }
};
