const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Contest = require('../models/Contest');
const Question = require('../models/Question');
const User = require('../models/User');
const { generateFullQuestionBank } = require('../seed/questionsData');

const JWT_SECRET = process.env.JWT_SECRET || 'gate_master_secret_jwt_key_2026';

let fallbackQuestions = null;
const getFallback = () => {
  if (!fallbackQuestions) fallbackQuestions = generateFullQuestionBank();
  return fallbackQuestions;
};

// Middleware
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No authorization token provided' });
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      return res.status(401).json({ error: 'User does not exist' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

// Seed default official contests if none exist
const seedDefaultContests = async () => {
  try {
    const count = await Contest.countDocuments();
    if (count === 0) {
      const allQ = await Question.find({}).limit(30);
      const qIds = allQ.length > 0 ? allQ.map(q => q.qId) : ['GATE-2026-CS-01', 'GATE-2025-CS-01', 'GATE-2024-CS-01', 'GATE-2023-CS-01', 'GATE-2022-CS-01'];

      const now = new Date();
      const pastStartTime = new Date(now.getTime() - 86400000 * 3);
      const pastEndTime = new Date(pastStartTime.getTime() + 3600000 * 2);

      const liveStartTime = new Date(now.getTime() - 1800000); // 30 min ago
      const liveEndTime = new Date(now.getTime() + 5400000); // 90 min later

      const upcomingStartTime = new Date(now.getTime() + 86400000 * 2);
      const upcomingEndTime = new Date(upcomingStartTime.getTime() + 7200000);

      const sampleContests = [
        {
          title: "GATE CS All-India Open Mock #1",
          description: "Full-length competitive contest covering core Operating Systems, DBMS, Algorithms, and Networks.",
          startTime: pastStartTime,
          endTime: pastEndTime,
          durationMinutes: 60,
          difficulty: "Hard",
          totalMarks: 25,
          status: "ended",
          questionIds: qIds.slice(0, 15),
          registeredUserIds: ["u1", "u2", "u3", "u4"],
          submissions: [
            { userId: "u1", username: "Aryan_IITK", score: 23, maxScore: 25, timeSpentSeconds: 2420, accuracy: 92, isVirtual: false, submittedAt: pastEndTime },
            { userId: "u2", username: "Sneha_GATE_AIR1", score: 21, maxScore: 25, timeSpentSeconds: 2890, accuracy: 88, isVirtual: false, submittedAt: pastEndTime },
            { userId: "u3", username: "Rohan_CS", score: 19, maxScore: 25, timeSpentSeconds: 3100, accuracy: 80, isVirtual: false, submittedAt: pastEndTime },
            { userId: "u4", username: "Pooja_Maths", score: 16, maxScore: 25, timeSpentSeconds: 3300, accuracy: 72, isVirtual: false, submittedAt: pastEndTime }
          ],
          leaderboard: [
            { rank: 1, userId: "u1", username: "Aryan_IITK", score: 23, maxScore: 25, timeSpentSeconds: 2420, isVirtual: false, submittedAt: pastEndTime },
            { rank: 2, userId: "u2", username: "Sneha_GATE_AIR1", score: 21, maxScore: 25, timeSpentSeconds: 2890, isVirtual: false, submittedAt: pastEndTime },
            { rank: 3, userId: "u3", username: "Rohan_CS", score: 19, maxScore: 25, timeSpentSeconds: 3100, isVirtual: false, submittedAt: pastEndTime },
            { rank: 4, userId: "u4", username: "Pooja_Maths", score: 16, maxScore: 25, timeSpentSeconds: 3300, isVirtual: false, submittedAt: pastEndTime }
          ]
        },
        {
          title: "GATE 2026 Grand Championship (LIVE)",
          description: "Live competitive mock exam testing recent multi-concept PYQs with official GATE negative marking.",
          startTime: liveStartTime,
          endTime: liveEndTime,
          durationMinutes: 60,
          difficulty: "Medium",
          totalMarks: 20,
          status: "live",
          questionIds: qIds.slice(5, 15),
          registeredUserIds: ["u1", "u2"],
          submissions: [
            { userId: "u1", username: "Vikram_Topper", score: 18, maxScore: 20, timeSpentSeconds: 2100, accuracy: 90, isVirtual: false, submittedAt: new Date() }
          ],
          leaderboard: [
            { rank: 1, userId: "u1", username: "Vikram_Topper", score: 18, maxScore: 20, timeSpentSeconds: 2100, isVirtual: false, submittedAt: new Date() }
          ]
        },
        {
          title: "GATE National Weekly Sprint #2",
          description: "Upcoming high-speed challenge focusing on Theory of Computation, Compilers, and Discrete Mathematics.",
          startTime: upcomingStartTime,
          endTime: upcomingEndTime,
          durationMinutes: 45,
          difficulty: "Hard",
          totalMarks: 15,
          status: "upcoming",
          questionIds: qIds.slice(10, 20),
          registeredUserIds: [],
          submissions: [],
          leaderboard: []
        }
      ];

      await Contest.insertMany(sampleContests);
      console.log('Seeded sample official contests into MongoDB');
    }
  } catch (err) {
    console.warn('Contest seed warning:', err.message);
  }
};

setTimeout(seedDefaultContests, 2000);

// GET /api/contests (List all contests)
router.get('/', async (req, res) => {
  try {
    const contests = await Contest.find().sort({ startTime: -1 });
    const now = new Date();

    const formatted = contests.map(c => {
      let liveStatus = c.status;
      if (now < c.startTime) {
        liveStatus = 'upcoming';
      } else if (now >= c.startTime && now <= c.endTime) {
        liveStatus = 'live';
      } else {
        liveStatus = 'ended';
      }

      return {
        id: c._id.toString(),
        title: c.title,
        description: c.description,
        startTime: c.startTime,
        endTime: c.endTime,
        durationMinutes: c.durationMinutes,
        difficulty: c.difficulty,
        totalMarks: c.totalMarks,
        questionCount: c.questionIds.length,
        status: liveStatus,
        participantCount: (c.submissions || []).length,
        registeredCount: (c.registeredUserIds || []).length,
        registeredUserIds: c.registeredUserIds || [],
        hasEnded: liveStatus === 'ended'
      };
    });

    res.json(formatted);
  } catch (err) {
    console.error('Contest list error:', err);
    res.status(500).json({ error: 'Failed to retrieve contests' });
  }
});

// POST /api/contests/create (Admin organizes a contest from available website questions)
router.post('/create', authMiddleware, async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin' || req.user.username === 'nikhilth121';
    if (!isAdmin) {
      return res.status(403).json({ error: 'Only admins can create and organize contests.' });
    }

    const {
      title,
      description,
      startTime,
      durationMinutes = 60,
      difficulty = 'Medium',
      questionIds = []
    } = req.body;

    if (!title || !startTime || !Array.isArray(questionIds) || questionIds.length === 0) {
      return res.status(400).json({ error: 'Title, start time, and at least 1 selected question are required' });
    }

    const start = new Date(startTime);
    const durMins = parseInt(durationMinutes) || 60;
    const end = new Date(start.getTime() + durMins * 60000);

    // Calculate total marks from selected questions
    let totalMarks = 0;
    try {
      const questions = await Question.find({
        $or: [
          { qId: { $in: questionIds } },
          { _id: { $in: questionIds.filter(id => id && id.length === 24) } }
        ]
      });
      totalMarks = questions.reduce((sum, q) => sum + (q.marks || 1), 0);
    } catch (e) {
      totalMarks = questionIds.length;
    }

    const newContest = new Contest({
      title,
      description: description || 'Official GATE Contest organized via Admin Portal',
      startTime: start,
      endTime: end,
      durationMinutes: durMins,
      difficulty,
      totalMarks: totalMarks || questionIds.length,
      questionIds,
      registeredUserIds: [req.user._id.toString()],
      submissions: [],
      leaderboard: [],
      createdBy: req.user.username || 'Admin'
    });

    await newContest.save();

    res.status(201).json({
      success: true,
      contestId: newContest._id,
      title: newContest.title,
      questionCount: questionIds.length
    });
  } catch (err) {
    console.error('Contest creation error:', err);
    res.status(500).json({ error: 'Failed to create contest in MongoDB' });
  }
});

// POST /api/contests/:id/register (User registers for a contest)
router.post('/:id/register', authMiddleware, async (req, res) => {
  try {
    const contest = await Contest.findById(req.params.id);
    if (!contest) {
      return res.status(404).json({ error: 'Contest not found' });
    }

    const uId = req.user._id.toString();
    if (!contest.registeredUserIds.includes(uId)) {
      contest.registeredUserIds.push(uId);
      await contest.save();
    }

    if (!req.user.contestRegistrations) req.user.contestRegistrations = [];
    if (!req.user.contestRegistrations.includes(contest._id.toString())) {
      req.user.contestRegistrations.push(contest._id.toString());
      await req.user.save();
    }

    res.json({ success: true, message: 'Registered successfully for ' + contest.title });
  } catch (err) {
    res.status(500).json({ error: 'Failed to register for contest' });
  }
});

// GET /api/contests/:id/start (Start Live or Virtual Contest)
router.get('/:id/start', authMiddleware, async (req, res) => {
  try {
    const contest = await Contest.findById(req.params.id);
    if (!contest) {
      return res.status(404).json({ error: 'Contest not found' });
    }

    const now = new Date();
    const isLive = now >= contest.startTime && now <= contest.endTime;
    const isVirtual = now > contest.endTime; // Contest already ended, user participating virtually!

    if (now < contest.startTime) {
      return res.status(400).json({
        error: `Contest has not started yet. Starts on ${contest.startTime.toLocaleString()}`
      });
    }

    // Fetch questions and strip answers
    const questions = await Question.find({
      $or: [
        { qId: { $in: contest.questionIds } },
        { _id: { $in: contest.questionIds.filter(id => id && id.length === 24) } }
      ]
    });
    const sanitized = questions.map((q, idx) => ({
      testQuestionIndex: idx + 1,
      id: q._id ? q._id.toString() : q.qId,
      qId: q.qId,
      year: q.year,
      subject: q.subject,
      topic: q.topic,
      difficulty: q.difficulty,
      marks: q.marks || 1,
      type: q.type || 'MCQ',
      questionText: q.questionText,
      codeSnippet: q.codeSnippet,
      options: q.options || [],
      natRange: q.type === 'NAT' ? true : undefined
    }));

    res.json({
      contestId: contest._id.toString(),
      title: contest.title,
      durationMinutes: contest.durationMinutes,
      difficulty: contest.difficulty,
      isVirtual,
      questions: sanitized
    });
  } catch (err) {
    console.error('Contest start error:', err);
    res.status(500).json({ error: 'Failed to start contest session' });
  }
});

// POST /api/contests/:id/submit (Submit Contest & Compute Live or Virtual Rank)
router.post('/:id/submit', authMiddleware, async (req, res) => {
  try {
    const contest = await Contest.findById(req.params.id);
    if (!contest) {
      return res.status(404).json({ error: 'Contest not found' });
    }

    const { timeSpentSeconds = 0, responses = {} } = req.body;
    const user = req.user;
    const now = new Date();
    const isVirtual = now > contest.endTime;

    // Fetch questions with answers
    const questions = await Question.find({
      $or: [
        { qId: { $in: contest.questionIds } },
        { _id: { $in: contest.questionIds.filter(id => id && id.length === 24) } }
      ]
    });

    let score = 0;
    let maxScore = 0;
    let correct = 0;
    let wrong = 0;
    let unattempted = 0;

    const subjectMap = {};
    const questionResults = [];
    const weakTopics = [];

    questions.forEach((q, idx) => {
      const marks = q.marks || 1;
      maxScore += marks;

      const userAns = responses[q.qId] !== undefined ? responses[q.qId] : responses[q._id.toString()];
      const isAnswered = userAns !== undefined && userAns !== null && userAns !== '';

      let isCorrect = false;
      let marksAwarded = 0;
      let status = 'unattempted';

      if (!isAnswered) {
        unattempted++;
        status = 'unattempted';
        marksAwarded = 0;
      } else {
        if (q.type === 'NAT') {
          const val = parseFloat(userAns);
          if (!isNaN(val)) {
            if (q.natRange && q.natRange.min !== undefined && q.natRange.max !== undefined) {
              isCorrect = val >= q.natRange.min && val <= q.natRange.max;
            } else {
              isCorrect = Math.abs(val - parseFloat(q.correctAnswer)) < 0.01;
            }
          }
        } else if (q.type === 'MSQ') {
          if (Array.isArray(userAns) && Array.isArray(q.correctAnswer)) {
            isCorrect = JSON.stringify([...userAns].sort()) === JSON.stringify([...q.correctAnswer].sort());
          }
        } else {
          isCorrect = String(userAns).trim().toUpperCase() === String(q.correctAnswer).trim().toUpperCase();
        }

        if (isCorrect) {
          correct++;
          status = 'correct';
          marksAwarded = marks;
          score += marks;
        } else {
          wrong++;
          status = 'wrong';
          if (q.type === 'MCQ') {
            const neg = marks === 2 ? 0.66 : 0.33;
            marksAwarded = -neg;
            score -= neg;
          } else {
            marksAwarded = 0;
          }
          weakTopics.push({
            subject: q.subject,
            topic: q.topic,
            questionText: q.questionText.slice(0, 80) + '...',
            marksLost: marks
          });
        }
      }

      // Track by subject
      if (!subjectMap[q.subject]) {
        subjectMap[q.subject] = {
          subject: q.subject,
          total: 0,
          attempted: 0,
          correct: 0,
          wrong: 0,
          marksObtained: 0,
          maxMarks: 0
        };
      }
      subjectMap[q.subject].total += 1;
      subjectMap[q.subject].maxMarks += marks;
      if (isAnswered) {
        subjectMap[q.subject].attempted += 1;
        if (isCorrect) subjectMap[q.subject].correct += 1;
        else subjectMap[q.subject].wrong += 1;
        subjectMap[q.subject].marksObtained += marksAwarded;
      }

      questionResults.push({
        questionId: q._id ? q._id.toString() : q.qId,
        qId: q.qId,
        year: q.year,
        subject: q.subject,
        topic: q.topic,
        difficulty: q.difficulty,
        marks: q.marks,
        type: q.type,
        questionText: q.questionText,
        codeSnippet: q.codeSnippet,
        options: q.options,
        userAnswer: userAns,
        correctAnswer: q.correctAnswer,
        natRange: q.natRange,
        isCorrect,
        marksAwarded: Number(marksAwarded.toFixed(2)),
        status,
        solution: q.solution
      });
    });

    const finalScore = Number(Math.max(0, score).toFixed(2));
    const accuracy = (correct + wrong) > 0 ? Math.round((correct / (correct + wrong)) * 100) : 0;

    // Format subject breakdown
    const subjectBreakdown = Object.values(subjectMap).map(sub => {
      const acc = sub.attempted > 0 ? (sub.correct / sub.attempted) * 100 : 0;
      let status = 'Moderate';
      if (acc >= 70) status = 'Strong';
      else if (acc < 40 || sub.attempted === 0) status = 'Needs Focus';

      return {
        ...sub,
        accuracy: Math.round(acc),
        marksObtained: Number(sub.marksObtained.toFixed(2)),
        status
      };
    });

    // Areas of improvement
    const areasOfImprovement = [];
    const weakSubjects = subjectBreakdown.filter(s => s.status === 'Needs Focus');
    weakSubjects.forEach(ws => {
      areasOfImprovement.push({
        subject: ws.subject,
        severity: ws.accuracy === 0 ? 'High' : 'Medium',
        message: `Low accuracy (${ws.accuracy}%) in ${ws.subject}. You scored ${ws.marksObtained} out of ${ws.maxMarks} marks.`,
        recommendedAction: `Review foundational theory and solve standard GATE PYQs (2015-2026) for ${ws.subject}.`
      });
    });

    if (areasOfImprovement.length === 0 && wrong > 0) {
      areasOfImprovement.push({
        subject: 'General Negative Marking Control',
        severity: 'Medium',
        message: `You incurred negative marking penalties on ${wrong} question(s).`,
        recommendedAction: 'Practice risk assessment: avoid guessing on MCQs where accuracy is below 70%.'
      });
    }

    // Add submission (or update if already submitted)
    const existingSubIndex = contest.submissions.findIndex(s => s.userId === user._id.toString());
    const submission = {
      userId: user._id.toString(),
      username: user.username,
      score: finalScore,
      maxScore,
      timeSpentSeconds,
      accuracy,
      isVirtual,
      submittedAt: new Date(),
      responses
    };

    if (existingSubIndex >= 0) {
      contest.submissions[existingSubIndex] = submission;
    } else {
      contest.submissions.push(submission);
    }

    // Recompute leaderboard
    // LeetCode/Codeforces style: sort by score desc, then timeSpent asc
    const allParticipants = [...contest.submissions];
    allParticipants.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.timeSpentSeconds - b.timeSpentSeconds;
    });

    let userRank = 1;
    contest.leaderboard = allParticipants.map((p, idx) => {
      const r = idx + 1;
      if (p.userId === user._id.toString()) {
        userRank = r;
      }
      return {
        rank: r,
        userId: p.userId,
        username: p.username,
        score: p.score,
        maxScore: p.maxScore,
        timeSpentSeconds: p.timeSpentSeconds,
        isVirtual: p.isVirtual,
        submittedAt: p.submittedAt
      };
    });

    await contest.save();

    // Update user profile with Last Test Rank!
    user.lastTestRank = {
      rank: userRank,
      contestTitle: contest.title,
      totalParticipants: contest.leaderboard.length,
      score: finalScore,
      isVirtual,
      date: new Date()
    };
    await user.save();

    res.json({
      success: true,
      rank: userRank,
      totalParticipants: contest.leaderboard.length,
      score: finalScore,
      maxScore,
      percentage: Math.round((finalScore / (maxScore || 1)) * 100),
      accuracy,
      attemptedCount: correct + wrong,
      correctCount: correct,
      wrongCount: wrong,
      unattemptedCount: Math.max(0, questions.length - (correct + wrong)),
      timeSpentSeconds,
      isVirtual,
      isContestResult: true,
      contestTitle: contest.title,
      subjectBreakdown,
      areasOfImprovement,
      questionResults,
      leaderboard: contest.leaderboard.slice(0, 50)
    });
  } catch (err) {
    console.error('Contest submission error:', err);
    res.status(500).json({ error: 'Failed to evaluate contest' });
  }
});

// GET /api/contests/:id/leaderboard
router.get('/:id/leaderboard', async (req, res) => {
  try {
    const contest = await Contest.findById(req.params.id);
    if (!contest) {
      return res.status(404).json({ error: 'Contest not found' });
    }

    res.json({
      title: contest.title,
      difficulty: contest.difficulty,
      totalParticipants: contest.leaderboard.length,
      leaderboard: contest.leaderboard || []
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load leaderboard' });
  }
});

module.exports = router;
