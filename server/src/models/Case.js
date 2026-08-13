const mongoose = require('mongoose');

const caseSchema = new mongoose.Schema(
  {
    caseNumber: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 200 },
    description: { type: String, maxlength: 5000, default: '' },
    caseType: {
      type: String,
      enum: [
        'civil',
        'criminal',
        'family',
        'property',
        'corporate',
        'employment',
        'contract',
        'intellectual_property',
        'other',
      ],
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['open', 'in_progress', 'hearing_scheduled', 'judgment_pending', 'closed', 'cancelled'],
      default: 'open',
      index: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
      index: true,
    },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    assignedLawyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    assignedStaff: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    courtName: { type: String, trim: true },
    courtLocation: { type: String, trim: true },
    judgeName: { type: String, trim: true },
    filingDate: { type: Date, default: Date.now },
    nextHearingDate: { type: Date, index: true },
    opposingParty: { type: String, trim: true },
    opposingLawyer: { type: String, trim: true },
    tags: [{ type: String, trim: true }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

caseSchema.index({ title: 'text', description: 'text', caseNumber: 'text' });

module.exports = mongoose.model('Case', caseSchema);
