/**
 * Standard JSON response helpers to keep the API envelope consistent.
 */
exports.ok = (res, data, message = 'OK', statusCode = 200) =>
  res.status(statusCode).json({ success: true, message, data });

exports.created = (res, data, message = 'Created') =>
  res.status(201).json({ success: true, message, data });

exports.fail = (res, message, statusCode = 400, data = null) =>
  res.status(statusCode).json({ success: false, message, data });
