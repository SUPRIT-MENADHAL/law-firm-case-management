const Notification = require('../models/Notification');
const { ok, fail } = require('../utils/response');

exports.list = async (req, res, next) => {
  try {
    const items = await Notification.find({ recipient: req.user.id })
      .sort({ createdAt: -1 })
      .limit(100);
    const unread = await Notification.countDocuments({ recipient: req.user.id, isRead: false });
    return ok(res, { items, unread });
  } catch (err) {
    next(err);
  }
};

exports.markRead = async (req, res, next) => {
  try {
    const n = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user.id },
      { isRead: true },
      { new: true }
    );
    if (!n) return fail(res, 'Notification not found', 404);
    return ok(res, n, 'Marked as read');
  } catch (err) {
    next(err);
  }
};

exports.markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ recipient: req.user.id, isRead: false }, { isRead: true });
    return ok(res, null, 'All notifications marked as read');
  } catch (err) {
    next(err);
  }
};
