const mongoose = require('mongoose');

const contestSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: 'Official GATE Competitive Mock Contest' },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  durationMinutes: { type: Number, default: 60 },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard', 'All-Level'], default: 'Medium' },
  totalMarks: { type: Number, default: 20 },
  status: { type: String, enum: ['upcoming', 'live', 'ended'], default: 'upcoming' },
  questionIds: [{ type: String, required: true }], // References Question qIds
  registeredUserIds: [{ type: String }],
  submissions: [{
    userId: { type: String, required: true },
    username: { type: String, required: true },
    score: { type: Number, default: 0 },
    maxScore: { type: Number, default: 0 },
    timeSpentSeconds: { type: Number, default: 0 },
    accuracy: { type: Number, default: 0 },
    isVirtual: { type: Boolean, default: false },
    submittedAt: { type: Date, default: Date.now },
    responses: { type: mongoose.Schema.Types.Mixed }
  }],
  leaderboard: [{
    rank: { type: Number },
    userId: { type: String },
    username: { type: String },
    score: { type: Number },
    maxScore: { type: Number },
    timeSpentSeconds: { type: Number },
    isVirtual: { type: Boolean, default: false },
    submittedAt: { type: Date }
  }],
  createdBy: { type: String, default: 'Admin' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Contest', contestSchema);
