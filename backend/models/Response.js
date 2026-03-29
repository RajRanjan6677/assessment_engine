const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId, required: true },
  providedAnswer: { type: mongoose.Schema.Types.Mixed, required: true }, // Mixed allows for arrays (checkboxes) or strings (text)
  isCorrect: { type: Boolean } // Optional: Populated by the backend if isGraded is true
});

const responseSchema = new mongoose.Schema({
  assessmentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Assessment', 
    required: true 
  },
  // If isAnonymous is true, this field is intentionally NOT saved by the backend.
  // If secure/identified, this holds the Token string or a User ID.
  respondentIdentifier: { type: String }, 
  
  answers: [answerSchema],
  
  // Optional: Only used if settings.isGraded is true
  totalScore: { type: Number }, 
  
  timeTaken: { type: Number } // In seconds, calculated by the backend 
}, { timestamps: true });

module.exports = mongoose.model('Response', responseSchema);