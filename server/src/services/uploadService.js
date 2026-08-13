const { cloudinary, configured } = require('../config/cloudinary');
const streamifier = require('streamifier');

/**
 * Cloudinary's `resource_type: 'auto'` stores PDFs as `image/upload/...pdf`,
 * which many browsers refuse to render inline ("Failed to load PDF document").
 * Routing non-image mimetypes to `resource_type: 'raw'` produces a
 * `https://res.cloudinary.com/<cloud>/raw/upload/...` URL that the browser
 * opens as a PDF directly. Images keep `resource_type: 'image'` for
 * transformation / preview support.
 */
const resourceTypeFor = (mimetype) => {
  if (!mimetype) return 'raw';
  if (mimetype.startsWith('image/')) return 'image';
  return 'raw';
};

const uploadBuffer = (buffer, options = {}) =>
  new Promise((resolve, reject) => {
    if (!configured) {
      // Degraded mode: return a placeholder URL so the UI still works.
      return resolve({ secure_url: `data:application/octet-stream;base64,`, public_id: 'local' });
    }
    const { mimetype, ...rest } = options;
    const params = { resource_type: resourceTypeFor(mimetype), ...rest };
    const upload = cloudinary.uploader.upload_stream(params, (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
    streamifier.createReadStream(buffer).pipe(upload);
  });

module.exports = { uploadBuffer, cloudinaryConfigured: configured, resourceTypeFor };
