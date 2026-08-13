const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    case: { type: mongoose.Schema.Types.ObjectId, ref: 'Case', required: true, index: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    fileName: { type: String, required: true },
    originalName: { type: String, required: true },
    fileUrl: { type: String, required: true },
    publicId: { type: String },
    fileType: { type: String, required: true },
    fileSize: { type: Number, required: true },
    extractedText: { type: String, default: '' },
    aiSummary: { type: String, default: '' },
    aiAnalysis: { type: mongoose.Schema.Types.Mixed, default: null },
    visibility: { type: String, enum: ['internal', 'client_visible'], default: 'internal' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Document', documentSchema);
