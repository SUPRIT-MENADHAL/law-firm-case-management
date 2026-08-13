const Activity = require('../models/Activity');
const { emitToUser } = require('../sockets');

const logActivity = async ({ user, action, caseId, description, metadata, ipAddress }) => {
  try {
    const entry = await Activity.create({
      user,
      action,
      case: caseId,
      description,
      metadata,
      ipAddress,
    });
    return entry;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[activity] failed to log', err.message);
    return null;
  }
};

module.exports = { logActivity, emitToUser };
