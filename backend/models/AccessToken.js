const mongoose = require('mongoose');

const accessTokenSchema = new mongoose.Schema({
  token: { 
    type: String, 
    required: true, 
    unique: true, 
    index: true // Indexed for extremely fast lookups during login
  },
  assessmentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Assessment', 
    required: true 
  },
  isUsed: { type: Boolean, default: false },
  usedAt: { type: Date } // Records exactly when the token was consumed
});

// Compound index to quickly find tokens for a specific assessment
accessTokenSchema.index({ assessmentId: 1, isUsed: 1 });

module.exports = mongoose.model('AccessToken', accessTokenSchema);