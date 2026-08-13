const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    case: { type: mongoose.Schema.Types.ObjectId, ref: 'Case', required: true, index: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true, maxlength: 5000 },
    visibility: { type: String, enum: ['internal', 'client_visible'], default: 'internal' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Note', noteSchema);
