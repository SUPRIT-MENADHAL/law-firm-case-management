const mongoose = require('mongoose');

const lawyerProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    barRegistrationNumber: { type: String, required: true, unique: true, trim: true },
    specialization: {
      type: [String],
      default: [],
      validate: [(v) => Array.isArray(v), 'Specialization must be an array'],
    },
    experience: { type: Number, default: 0, min: 0 }, // years
    phone: { type: String, trim: true },
    officeLocation: { type: String, trim: true },
    bio: { type: String, maxlength: 1500 },
    availabilityStatus: {
      type: String,
      enum: ['available', 'busy', 'unavailable'],
      default: 'available',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('LawyerProfile', lawyerProfileSchema);
