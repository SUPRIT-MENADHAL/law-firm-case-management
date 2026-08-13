const Document = require('../models/Document');
const Case = require('../models/Case');
const AppError = require('../utils/AppError');
const { ok, fail } = require('../utils/response');
const aiService = require('../services/aiService');
const { loadCaseForUser } = require('../utils/caseAccess');
const { logActivity } = require('../services/activityService');
const User = require('../models/User');

const ensureAuthorized = async (req) => {
  await loadCaseForUser(req, 'caseId');
  if (req.user.role === 'client') {
    throw new AppError('AI features are not available for clients', 403);
  }
};

const isConfigured = (req, res) => {
  if (!aiService.isConfigured) {
    return res.status(503).json({
      success: false,
      message: 'AI features are currently unavailable. Please configure the AI service.',
    });
  }
  return null;
};

exports.summarizeDocument = async (req, res, next) => {
  try {
    if (isConfigured(req, res)) return;
    const { documentId } = req.body;
    if (!documentId) return fail(res, 'documentId is required', 400);
    const doc = await Document.findById(documentId);
    if (!doc) return fail(res, 'Document not found', 404);
    req.params.caseId = doc.case.toString();
    await ensureAuthorized(req);
    const r = await aiService.summarizeDocument(doc);
    if (r.ok) {
      doc.aiSummary = JSON.stringify(r.summary);
      await doc.save();
      await logActivity({
        user: req.user.id,
        action: 'AI_ANALYSIS',
        caseId: doc.case,
        description: `${req.user.name} generated an AI summary for ${doc.originalName}`,
        ipAddress: req.ip,
      });
    }
    return ok(res, r);
  } catch (err) {
    next(err);
  }
};

exports.analyzeDocument = async (req, res, next) => {
  try {
    if (isConfigured(req, res)) return;
    const { documentId } = req.body;
    if (!documentId) return fail(res, 'documentId is required', 400);
    const doc = await Document.findById(documentId);
    if (!doc) return fail(res, 'Document not found', 404);
    req.params.caseId = doc.case.toString();
    await ensureAuthorized(req);
    const r = await aiService.analyzeDocument(doc);
    if (r.ok) {
      doc.aiAnalysis = r.analysis;
      await doc.save();
      await logActivity({
        user: req.user.id,
        action: 'AI_ANALYSIS',
        caseId: doc.case,
        description: `${req.user.name} ran AI analysis on ${doc.originalName}`,
        ipAddress: req.ip,
      });
    }
    return ok(res, r);
  } catch (err) {
    next(err);
  }
};

exports.askCase = async (req, res, next) => {
  try {
    if (isConfigured(req, res)) return;
    const { caseId, question } = req.body;
    if (!caseId || !question) return fail(res, 'caseId and question are required', 400);
    req.params.caseId = caseId;
    await ensureAuthorized(req);
    const docs = await Document.find({ case: req.case._id }).select('originalName fileType extractedText');
    const r = await aiService.askCase(req.case, question, docs);
    if (r.ok) {
      await logActivity({
        user: req.user.id,
        action: 'AI_QUESTION',
        caseId: req.case._id,
        description: `${req.user.name} asked AI: "${question.slice(0, 80)}"`,
        ipAddress: req.ip,
      });
    }
    return ok(res, r);
  } catch (err) {
    next(err);
  }
};

exports.extractInformation = async (req, res, next) => {
  try {
    if (isConfigured(req, res)) return;
    const { caseId, fields } = req.body;
    if (!caseId || !Array.isArray(fields) || !fields.length) {
      return fail(res, 'caseId and fields[] are required', 400);
    }
    req.params.caseId = caseId;
    await ensureAuthorized(req);
    const docs = await Document.find({ case: req.case._id }).select('originalName fileType extractedText');
    const r = await aiService.extractInformation(req.case, docs, fields);
    return ok(res, r);
  } catch (err) {
    next(err);
  }
};

exports.status = async (req, res, next) => {
  try {
    return ok(res, {
      configured: aiService.isConfigured,
      disclaimer: aiService.DISCLAIMER,
    });
  } catch (err) {
    next(err);
  }
};
