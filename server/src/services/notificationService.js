const Notification = require('../models/Notification');
const { emitToUser } = require('../sockets');

const notify = async ({ recipient, title, message, type = 'system', relatedCase }) => {
  try {
    const n = await Notification.create({ recipient, title, message, type, relatedCase });
    emitToUser(recipient.toString(), 'notification:new', n);
    return n;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[notify] failed', err.message);
    return null;
  }
};

module.exports = { notify };
