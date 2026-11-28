const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Question = require('../models/Question');
const User = require('../models/User');
const { baseQuestions, generateFullQuestionBank } = require('../seed/questionsData');

const JWT_SECRET = process.env.JWT_SECRET || 'gate_master_secret_jwt_key_2026';

let fallbackQuestions = null;
const getFallback = () => {
  if (!fallbackQuestions) {
    fallbackQuestions = generateFullQuestionBank();
  }
  return fallbackQuestions;
};

// GET /api/questions/stats (Summary for dashboard & filters)
router.get('/stats', async (req, res) => {
  try {
    let total = 0;
    try {
      total = await Question.countDocuments();
    } catch (e) {
      total = getFallback().length;
    }

    if (total === 0) {
      total = getFallback().length;
    }

    const subjects = [
      "Operating Systems",
      "DBMS",
      "Computer Networks",
      "Algorithms",
      "Data Structures",
      "Theory of Computation",
      "Compiler Design",
      "Digital Logic & Computer Organization",
      "Engineering Mathematics",
      "General Aptitude"
    ];

    res.json({
      totalQuestions: total,
      yearRange: { start: 2000, end: 2026 },
      subjects,
      difficulties: ['Easy', 'Medium', 'Hard']
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: 'Failed to fetch question stats' });
  }
});

// GET /api/questions/subtopics (Get all subtopics grouped by subject with question count)
router.get('/subtopics', async (req, res) => {
  try {
    const { subject } = req.query;
    const match = {};
    if (subject && subject !== 'All') {
      match.subject = subject;
    }

    let results = [];
    try {
      results = await Question.aggregate([
        { $match: match },
        {
          $group: {
            _id: { subject: "$subject", topic: "$topic" },
            count: { $sum: 1 },
            easyCount: { $sum: { $cond: [{ $eq: ["$difficulty", "Easy"] }, 1, 0] } },
            mediumCount: { $sum: { $cond: [{ $eq: ["$difficulty", "Medium"] }, 1, 0] } },
            hardCount: { $sum: { $cond: [{ $eq: ["$difficulty", "Hard"] }, 1, 0] } }
          }
        },
        { $sort: { "_id.subject": 1, count: -1 } }
      ]);
    } catch (e) {
      results = [];
    }

    if (!results || results.length === 0) {
      let pool = getFallback();
      if (subject && subject !== 'All') pool = pool.filter(q => q.subject === subject);
      const map = {};
      pool.forEach(q => {
        const key = `${q.subject}:::${q.topic}`;
        if (!map[key]) {
          map[key] = {
            _id: { subject: q.subject, topic: q.topic },
            count: 0,
            easyCount: 0,
            mediumCount: 0,
            hardCount: 0
          };
        }
        map[key].count++;
        if (q.difficulty === 'Easy') map[key].easyCount++;
        if (q.difficulty === 'Medium') map[key].mediumCount++;
        if (q.difficulty === 'Hard') map[key].hardCount++;
      });
      results = Object.values(map);
    }

    const grouped = {};
    results.forEach(r => {
      const s = r._id.subject;
      if (!grouped[s]) grouped[s] = [];
      grouped[s].push({
        topic: r._id.topic,
        count: r.count,
        easyCount: r.easyCount,
        mediumCount: r.mediumCount,
        hardCount: r.hardCount
      });
    });

    res.json({
      success: true,
      subtopics: grouped
    });
  } catch (error) {
    console.error('Subtopics fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch subtopics' });
  }
});

// GET /api/questions (List with filtering)
router.get('/', async (req, res) => {
  try {
    const { subject, year, difficulty, topic, search, mode, limit = 50, skip = 0 } = req.query;

    const query = {};
    if (subject && subject !== 'All') {
      query.subject = subject;
    }
    if (year && year !== 'All') {
      query.year = parseInt(year);
    }
    if (difficulty && difficulty !== 'All') {
      query.difficulty = difficulty;
    }
    if (topic && topic !== 'All') {
      query.topic = topic;
    }
    if (search) {
      query.$or = [
        { questionText: { $regex: search, $options: 'i' } },
        { topic: { $regex: search, $options: 'i' } },
        { qId: { $regex: search, $options: 'i' } }
      ];
    }

    let questions = [];
    let total = 0;

    try {
      if (mode === 'miscellaneous') {
        questions = await Question.aggregate([
          { $match: query },
          { $sample: { size: parseInt(limit) || 30 } }
        ]);
        total = questions.length;
      } else {
        total = await Question.countDocuments(query);
        questions = await Question.find(query)
          .sort({ year: -1, _id: 1 })
          .skip(parseInt(skip))
          .limit(parseInt(limit));
      }
    } catch (dbErr) {
      let pool = getFallback();
      if (subject && subject !== 'All') pool = pool.filter(q => q.subject === subject);
      if (year && year !== 'All') pool = pool.filter(q => q.year === parseInt(year));
      if (difficulty && difficulty !== 'All') pool = pool.filter(q => q.difficulty === difficulty);
      if (search) pool = pool.filter(q => q.questionText.toLowerCase().includes(search.toLowerCase()) || q.topic.toLowerCase().includes(search.toLowerCase()));
      
      if (mode === 'miscellaneous') {
        pool = [...pool].sort(() => Math.random() - 0.5);
      }
      total = pool.length;
      questions = pool.slice(parseInt(skip), parseInt(skip) + parseInt(limit));
    }

    res.json({
      total,
      count: questions.length,
      questions
    });
  } catch (error) {
    console.error('Questions fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch questions' });
  }
});

// GET /api/questions/:id (Single question)
router.get('/:id', async (req, res) => {
  try {
    let question = null;
    try {
      question = await Question.findById(req.params.id) || await Question.findOne({ qId: req.params.id });
    } catch (e) {
      question = getFallback().find(q => q.qId === req.params.id || q._id === req.params.id);
    }

    if (!question) {
      question = getFallback().find(q => q.qId === req.params.id);
    }

    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    res.json(question);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/questions/:id/check (Check answer in Practice Mode & return instant detailed solution + record user progress)
router.post('/:id/check', async (req, res) => {
  try {
    const { userAnswer } = req.body;
    let question = null;

    try {
      question = await Question.findById(req.params.id) || await Question.findOne({ qId: req.params.id });
    } catch (e) {
      question = getFallback().find(q => q.qId === req.params.id || q._id === req.params.id);
    }

    if (!question) {
      question = getFallback().find(q => q.qId === req.params.id);
    }

    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    let isCorrect = false;

    if (question.type === 'NAT') {
      const val = parseFloat(userAnswer);
      if (!isNaN(val)) {
        if (question.natRange && question.natRange.min !== undefined && question.natRange.max !== undefined) {
          isCorrect = val >= question.natRange.min && val <= question.natRange.max;
        } else {
          isCorrect = Math.abs(val - parseFloat(question.correctAnswer)) < 0.01;
        }
      }
    } else if (question.type === 'MSQ') {
      if (Array.isArray(userAnswer) && Array.isArray(question.correctAnswer)) {
        const sortedUser = [...userAnswer].sort();
        const sortedCorrect = [...question.correctAnswer].sort();
        isCorrect = JSON.stringify(sortedUser) === JSON.stringify(sortedCorrect);
      }
    } else {
      isCorrect = String(userAnswer).trim().toUpperCase() === String(question.correctAnswer).trim().toUpperCase();
    }

    // If user is authenticated, record solve in MongoDB
    let updatedSolved = null;
    let updatedStats = null;
    try {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await User.findById(decoded.id);
        if (user) {
          if (!Array.isArray(user.solvedQuestions)) user.solvedQuestions = [];
          const existingIdx = user.solvedQuestions.findIndex(s => s.qId === question.qId);
          if (existingIdx >= 0) {
            user.solvedQuestions[existingIdx].isCorrect = isCorrect;
            user.solvedQuestions[existingIdx].difficulty = question.difficulty || 'Medium';
            user.solvedQuestions[existingIdx].subject = question.subject;
            user.solvedQuestions[existingIdx].solvedAt = new Date();
          } else {
            user.solvedQuestions.push({
              qId: question.qId,
              subject: question.subject,
              difficulty: question.difficulty || 'Medium',
              isCorrect: isCorrect,
              solvedAt: new Date()
            });
          }

          user.stats.totalAttempted += 1;
          if (isCorrect) user.stats.totalCorrect += 1;
          else user.stats.totalWrong += 1;
          user.stats.averageAccuracy = Math.round((user.stats.totalCorrect / user.stats.totalAttempted) * 100);

          await user.save();
          updatedSolved = user.solvedQuestions;
          updatedStats = user.stats;
        }
      }
    } catch (err) {
      // Non-blocking for unauthenticated or guests
    }

    res.json({
      isCorrect,
      userAnswer,
      correctAnswer: question.correctAnswer,
      marks: question.marks,
      difficulty: question.difficulty,
      subject: question.subject,
      qId: question.qId,
      solution: question.solution,
      solvedQuestions: updatedSolved,
      stats: updatedStats
    });
  } catch (error) {
    console.error('Answer check error:', error);
    res.status(500).json({ error: 'Failed to verify answer' });
  }
});

module.exports = router;
