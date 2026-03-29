const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  questionType: { 
    type: String, 
    enum: ['multiple_choice', 'text_input', 'checkbox'], 
    required: true 
  },
  options: [{ type: String }], // Only populated if multiple_choice or checkbox
  correctAnswer: { type: String } // Optional: Only used if it's a graded quiz
});

const assessmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  creatorId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', // Refers to the Admin/Creator who made it
    required: true 
  },
  settings: {
    isAnonymous: { type: Boolean, default: false },
    isGraded: { type: Boolean, default: false },
    timeLimit: { type: Number }, // In minutes (optional)
  },
  questions: [questionSchema] // Embedding the questions array
}, { timestamps: true });

module.exports = mongoose.model('Assessment', assessmentSchema);