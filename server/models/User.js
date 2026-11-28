const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  avatar: { type: String, default: '' }, // Avatar preset or URL
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  targetExam: { 
    type: String, 
    enum: ['GATE', 'ISRO', 'BARC', 'UGCNET', 'NIELIT'], 
    default: 'GATE' 
  },
  hasSelectedExam: { type: Boolean, default: false },
  isGuest: { type: Boolean, default: false },
  bookmarks: [{ type: String }], // Question qId or _id
  solvedQuestions: [{
    qId: String,
    subject: String,
    difficulty: String,
    isCorrect: Boolean,
    solvedAt: { type: Date, default: Date.now }
  }],
  lastTestRank: {
    rank: { type: Number, default: 0 },
    contestTitle: { type: String, default: 'None' },
    totalParticipants: { type: Number, default: 0 },
    score: { type: Number, default: 0 },
    isVirtual: { type: Boolean, default: false },
    date: { type: Date }
  },
  contestRegistrations: [{ type: String }],
  stats: {
    totalAttempted: { type: Number, default: 0 },
    totalCorrect: { type: Number, default: 0 },
    totalWrong: { type: Number, default: 0 },
    testsTaken: { type: Number, default: 0 },
    averageAccuracy: { type: Number, default: 0 }
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
