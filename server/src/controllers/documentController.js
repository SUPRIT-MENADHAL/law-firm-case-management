const Document = require('../models/Document');
const { loadCaseForUser } = require('../utils/caseAccess');
const AppError = require('../utils/AppError');
const { ok, created, fail } = require('../utils/response');
const upload = require('../config/multer');
const { uploadBuffer, cloudinaryConfigured } = require('../services/uploadService');
const { extractFromBuffer } = require('../services/textExtractionService');
const { logActivity } = require('../services/activityService');
const notificationService = require('../services/notificationService');
const aiService = require('../services/aiService');

const visibilityFor = (role) => (role === 'client' ? 'client_visible' : 'internal');

exports.upload = [
  upload.single('file'),
  async (req, res, next) => {
    try {
      if (!req.file) return fail(res, 'A file is required', 400);
      const { case: caseId, visibility } = req.body;
      if (!caseId) return fail(res, 'case is required', 400);

      req.params.caseId = caseId;
      await loadCaseForUser(req, 'caseId');

      if (!['lawyer', 'admin', 'staff'].includes(req.user.role)) {
        return fail(res, 'You cannot upload documents to this case', 403);
      }

      const { buffer, mimetype, originalname, size } = req.file;
      const result = await uploadBuffer(buffer, { folder: `law-firm/${req.case._id}`, mimetype });

      const extracted = await extractFromBuffer(buffer, mimetype);

      const doc = await Document.create({
        case: req.case._id,
        uploadedBy: req.user.id,
        fileName: originalname,
        originalName: originalname,
        fileUrl: result.secure_url,
        publicId: result.public_id,
        fileType: mimetype,
        fileSize: size,
        extractedText: extracted,
        visibility: visibility || (req.user.role === 'staff' ? 'internal' : 'internal'),
      });

      await logActivity({
        user: req.user.id,
        action: 'UPLOAD_DOCUMENT',
        caseId: req.case._id,
        description: `${req.user.name} uploaded ${originalname} to ${req.case.caseNumber}`,
        metadata: { documentId: doc._id },
        ipAddress: req.ip,
      });

      if (req.case.client && doc.visibility === 'client_visible') {
        await notificationService.notify({
          recipient: req.case.client._id,
          title: 'New document available',
          message: `A new document was added to ${req.case.caseNumber}`,
          type: 'document',
          relatedCase: req.case._id,
        });
      }

      return created(res, doc, 'Document uploaded');
    } catch (err) {
      next(err);
    }
  },
];

exports.listForCase = async (req, res, next) => {
  try {
    await loadCaseForUser(req, 'caseId');
    const filter = { case: req.case._id };
    if (req.user.role === 'client') filter.visibility = 'client_visible';
    const items = await Document.find(filter)
      .populate('uploadedBy', 'name email role')
      .sort({ createdAt: -1 });
    return ok(res, items);
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.id).populate('uploadedBy', 'name email');
    if (!doc) return fail(res, 'Document not found', 404);
    req.params.caseId = doc.case.toString();
    await loadCaseForUser(req, 'caseId');
    if (req.user.role === 'client' && doc.visibility !== 'client_visible') {
      return fail(res, 'You do not have access to this document', 403);
    }
    return ok(res, doc);
  } catch (err) {
    next(err);
  }
};

exports.setVisibility = async (req, res, next) => {
  try {
    if (!['admin', 'lawyer'].includes(req.user.role)) return fail(res, 'Forbidden', 403);
    const { visibility } = req.body;
    if (!['internal', 'client_visible'].includes(visibility)) {
      return fail(res, 'Invalid visibility', 422);
    }
    const doc = await Document.findByIdAndUpdate(req.params.id, { visibility }, { new: true });
    if (!doc) return fail(res, 'Document not found', 404);
    return ok(res, doc, 'Visibility updated');
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return fail(res, 'Document not found', 404);
    if (doc.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return fail(res, 'Forbidden', 403);
    }
    await doc.deleteOne();
    await logActivity({
      user: req.user.id,
      action: 'DELETE_DOCUMENT',
      caseId: doc.case,
      description: `${req.user.name} deleted ${doc.originalName}`,
      ipAddress: req.ip,
    });
    return ok(res, null, 'Document deleted');
  } catch (err) {
    next(err);
  }
};
