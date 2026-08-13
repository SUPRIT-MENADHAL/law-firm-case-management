const mongoose = require('mongoose');

const clientProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    address: { type: String, trim: true },
    dateOfBirth: { type: Date },
    emergencyContact: { type: String, trim: true },
    occupation: { type: String, trim: true },
    notes: { type: String, maxlength: 2000 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ClientProfile', clientProfileSchema);
