const mongoose = require('mongoose');

const hearingSchema = new mongoose.Schema(
  {
    case: { type: mongoose.Schema.Types.ObjectId, ref: 'Case', required: true, index: true },
    date: { type: Date, required: true, index: true },
    time: { type: String, required: true },
    court: { type: String, trim: true },
    judge: { type: String, trim: true },
    purpose: { type: String, trim: true },
    result: { type: String, trim: true },
    nextHearingDate: { type: Date },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Hearing', hearingSchema);
