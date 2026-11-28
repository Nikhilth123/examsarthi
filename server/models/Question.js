const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  qId: { type: String, required: true, unique: true, index: true },
  year: { type: Number, required: true, index: true },
  subject: { type: String, required: true, index: true },
  topic: { type: String, required: true, index: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true, index: true },
  marks: { type: Number, default: 1 }, // 1 or 2
  type: { type: String, enum: ['MCQ', 'MSQ', 'NAT'], default: 'MCQ' },
  questionText: { type: String, required: true },
  codeSnippet: { type: String, default: '' },
  options: [{
    id: { type: String }, // 'A', 'B', 'C', 'D'
    text: { type: String }
  }],
  correctAnswer: { type: mongoose.Schema.Types.Mixed, required: true }, // 'B', ['A','C'], or 42
  natRange: {
    min: { type: Number },
    max: { type: Number }
  },
  solution: {
    summary: { type: String, required: true },
    steps: [{ type: String }],
    correctOption: { type: String },
    keyTakeaway: { type: String },
    formulaUsed: { type: String }
  },
  conceptsCovered: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model('Question', questionSchema);
