/**
 * Cloudinary configuration. If credentials are missing, all helpers degrade
 * gracefully and the controller stores a stub URL — the developer can fix
 * configuration without crashing the app.
 */
const env = require('../config/env');
let configured = false;
try {
  const cloudinary = require('cloudinary').v2;
  if (env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret) {
    cloudinary.config({
      cloud_name: env.cloudinary.cloudName,
      api_key: env.cloudinary.apiKey,
      api_secret: env.cloudinary.apiSecret,
    });
    configured = true;
  }
  module.exports = { cloudinary, configured };
} catch (e) {
  module.exports = { cloudinary: null, configured: false };
}
