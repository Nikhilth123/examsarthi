const mongoose = require('mongoose');

const testResultSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  testTitle: { type: String, default: 'Custom GATE Test' },
  difficulty: { type: String, default: 'Medium' },
  totalQuestions: { type: Number, required: true },
  durationMinutes: { type: Number, required: true },
  timeSpentSeconds: { type: Number, default: 0 },
  score: { type: Number, required: true },
  maxScore: { type: Number, required: true },
  percentage: { type: Number, default: 0 },
  accuracy: { type: Number, default: 0 },
  attemptedCount: { type: Number, default: 0 },
  correctCount: { type: Number, default: 0 },
  wrongCount: { type: Number, default: 0 },
  unattemptedCount: { type: Number, default: 0 },
  subjectBreakdown: [{
    subject: String,
    total: Number,
    attempted: Number,
    correct: Number,
    wrong: Number,
    accuracy: Number,
    marksObtained: Number,
    maxMarks: Number,
    status: { type: String, enum: ['Strong', 'Moderate', 'Needs Focus'] }
  }],
  areasOfImprovement: [{
    subject: String,
    topic: String,
    severity: { type: String, enum: ['High', 'Medium', 'Low'] },
    message: String,
    recommendedAction: String
  }],
  questionResults: [{
    questionId: String,
    qId: String,
    year: Number,
    subject: String,
    topic: String,
    difficulty: String,
    marks: Number,
    type: String,
    questionText: String,
    codeSnippet: String,
    options: [{ id: String, text: String }],
    userAnswer: mongoose.Schema.Types.Mixed,
    correctAnswer: mongoose.Schema.Types.Mixed,
    natRange: { min: Number, max: Number },
    isCorrect: Boolean,
    marksAwarded: Number,
    status: { type: String, enum: ['correct', 'wrong', 'unattempted'] },
    solution: {
      summary: String,
      steps: [String],
      correctOption: String,
      keyTakeaway: String,
      formulaUsed: String
    }
  }],
  createdAt: { type: Date, default: Date.now, index: true }
});

module.exports = mongoose.model('TestResult', testResultSchema);
