const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Question = require('../models/Question');
const { generateFullQuestionBank } = require('../seed/questionsData');

const JWT_SECRET = process.env.JWT_SECRET || 'gate_master_secret_jwt_key_2026';

let fallbackQuestions = null;
const getFallback = () => {
  if (!fallbackQuestions) fallbackQuestions = generateFullQuestionBank();
  return fallbackQuestions;
};

// Ensure nikhilth121 Admin Account Exists in MongoDB
const ensureAdminAccount = async () => {
  try {
    const adminUsername = 'nikhilth121';
    const adminEmail = 'nikhilth121@gmail.com';
    const adminPassword = 'password123'; // will be updated or set to 123456

    let admin = await User.findOne({
      $or: [{ username: adminUsername }, { email: adminEmail }]
    });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('123456', salt);

    if (!admin) {
      admin = new User({
        username: adminUsername,
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=nikhilth121',
        isGuest: false,
        targetExam: 'GATE',
        hasSelectedExam: true,
        bookmarks: [],
        solvedQuestions: [],
        stats: {
          totalAttempted: 0,
          totalCorrect: 0,
          totalWrong: 0,
          testsTaken: 0,
          averageAccuracy: 0
        }
      });
      await admin.save();
      console.log('Admin account nikhilth121 created successfully in MongoDB with password 123456');
    } else {
      // Ensure username is nikhilth121, password is reset to 123456, and role is admin
      admin.username = adminUsername;
      admin.password = hashedPassword;
      admin.role = 'admin';
      if (!admin.avatar) {
        admin.avatar = 'https://api.dicebear.com/7.x/bottts/svg?seed=nikhilth121';
      }
      await admin.save();
      console.log('Admin account nikhilth121 verified in MongoDB with password 123456');
    }
  } catch (err) {
    console.warn('Admin check warning:', err.message);
  }
};

setTimeout(ensureAdminAccount, 1000);

// Authentication Middleware
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No authorization token provided. Please log in.' });
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      return res.status(401).json({ error: 'User does not exist or token expired.' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired session. Please log in again.' });
  }
};

// POST /api/auth/register (Create New Account)
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, Email, and Password are all required.' });
    }

    if (password.length < 4) {
      return res.status(400).json({ error: 'Password must be at least 4 characters.' });
    }

    const cleanUsername = username.trim();
    const cleanEmail = email.toLowerCase().trim();

    // Check if username or email already exists
    const existing = await User.findOne({
      $or: [{ email: cleanEmail }, { username: cleanUsername }]
    });

    if (existing) {
      if (existing.email === cleanEmail) {
        return res.status(400).json({ error: 'An account with this email already exists. Please log in.' });
      }
      if (existing.username === cleanUsername) {
        return res.status(400).json({ error: 'This username is already taken. Please choose another.' });
      }
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      username: cleanUsername,
      email: cleanEmail,
      password: hashedPassword,
      role: cleanUsername === 'nikhilth121' ? 'admin' : 'user',
      targetExam: req.body.targetExam || 'GATE',
      hasSelectedExam: !!req.body.targetExam,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${cleanUsername}`,
      isGuest: false,
      bookmarks: [],
      solvedQuestions: [],
      stats: {
        totalAttempted: 0,
        totalCorrect: 0,
        totalWrong: 0,
        testsTaken: 0,
        averageAccuracy: 0
      }
    });

    await newUser.save();

    const token = jwt.sign(
      { id: newUser._id, username: newUser.username, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.status(201).json({
      token,
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
        targetExam: newUser.targetExam,
        hasSelectedExam: newUser.hasSelectedExam,
        avatar: newUser.avatar,
        bookmarks: newUser.bookmarks,
        stats: newUser.stats,
        lastTestRank: newUser.lastTestRank
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Registration error: ' + error.message });
  }
});

// POST /api/auth/login (Sign In using Username OR Email + Password)
router.post('/login', async (req, res) => {
  try {
    const { identifier, email, password } = req.body;
    const loginId = (identifier || email || '').trim();

    if (!loginId || !password) {
      return res.status(400).json({ error: 'Username/Email and Password are required.' });
    }

    // Allow user to login by either username OR email (case-insensitive)
    const user = await User.findOne({
      $or: [
        { email: loginId.toLowerCase() },
        { username: loginId }
      ]
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials. User not found.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid password. Please check and try again.' });
    }

    const token = jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role || 'user',
        targetExam: user.targetExam || 'GATE',
        hasSelectedExam: !!user.hasSelectedExam,
        avatar: user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}`,
        bookmarks: user.bookmarks || [],
        solvedQuestions: user.solvedQuestions || [],
        stats: user.stats,
        lastTestRank: user.lastTestRank
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login: ' + error.message });
  }
});

// GET /api/auth/me (Get Current Authenticated User)
router.get('/me', authMiddleware, async (req, res) => {
  res.json({
    id: req.user._id,
    username: req.user.username,
    email: req.user.email,
    role: req.user.role || 'user',
    targetExam: req.user.targetExam || 'GATE',
    hasSelectedExam: !!req.user.hasSelectedExam,
    avatar: req.user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${req.user.username}`,
    bookmarks: req.user.bookmarks || [],
    solvedQuestions: req.user.solvedQuestions || [],
    stats: req.user.stats,
    lastTestRank: req.user.lastTestRank
  });
});

// PUT /api/auth/target-exam (Select or Switch Target Examination)
router.put('/target-exam', authMiddleware, async (req, res) => {
  try {
    const { targetExam } = req.body;
    if (!targetExam) {
      return res.status(400).json({ error: 'targetExam is required' });
    }
    const user = req.user;
    user.targetExam = targetExam;
    user.hasSelectedExam = true;
    await user.save();

    res.json({
      success: true,
      message: `Target examination updated to ${targetExam}`,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        targetExam: user.targetExam,
        hasSelectedExam: user.hasSelectedExam,
        avatar: user.avatar,
        bookmarks: user.bookmarks,
        solvedQuestions: user.solvedQuestions || [],
        stats: user.stats,
        lastTestRank: user.lastTestRank
      }
    });
  } catch (err) {
    console.error('Target exam update error:', err);
    res.status(500).json({ error: 'Failed to update target exam' });
  }
});

// PUT /api/auth/settings/profile (Change Username / Display Name, Avatar & Target Exam)
router.put('/settings/profile', authMiddleware, async (req, res) => {
  try {
    const { username, avatar, targetExam } = req.body;
    const user = req.user;

    if (username && username.trim() !== user.username) {
      const cleanUsername = username.trim();
      const existing = await User.findOne({ username: cleanUsername });
      if (existing && existing._id.toString() !== user._id.toString()) {
        return res.status(400).json({ error: 'This username is already taken. Please pick another.' });
      }
      user.username = cleanUsername;
    }

    if (avatar !== undefined) {
      user.avatar = avatar;
    }

    if (targetExam) {
      user.targetExam = targetExam;
      user.hasSelectedExam = true;
    }

    await user.save();

    res.json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        targetExam: user.targetExam,
        hasSelectedExam: user.hasSelectedExam,
        avatar: user.avatar,
        bookmarks: user.bookmarks,
        solvedQuestions: user.solvedQuestions || [],
        stats: user.stats,
        lastTestRank: user.lastTestRank
      }
    });
  } catch (err) {
    console.error('Profile settings error:', err);
    res.status(500).json({ error: 'Failed to update profile settings.' });
  }
});

// PUT /api/auth/settings/password (Change Password)
router.put('/settings/password', authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Both current password and new password are required.' });
    }

    if (newPassword.length < 4) {
      return res.status(400).json({ error: 'New password must be at least 4 characters.' });
    }

    const user = await User.findById(req.user._id);
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Current password does not match.' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ success: true, message: 'Password updated successfully!' });
  } catch (err) {
    console.error('Password change error:', err);
    res.status(500).json({ error: 'Failed to update password.' });
  }
});

// POST /api/auth/forgot-password (Reset Password for Registered User via Username or Email)
router.post('/forgot-password', async (req, res) => {
  try {
    const { identifier, newPassword } = req.body;
    const cleanId = (identifier || '').trim();

    if (!cleanId || !newPassword) {
      return res.status(400).json({ error: 'Username or Email, and a new password are required.' });
    }

    if (newPassword.length < 4) {
      return res.status(400).json({ error: 'New password must be at least 4 characters long.' });
    }

    const user = await User.findOne({
      $or: [
        { email: cleanId.toLowerCase() },
        { username: cleanId }
      ]
    });

    if (!user) {
      return res.status(404).json({ error: 'No account found matching this username or email.' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({
      success: true,
      message: 'Password reset successfully! You can now sign in with your new password.'
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ error: 'Server error while resetting password: ' + err.message });
  }
});

// GET /api/auth/profile (Comprehensive Profile Stats & Exam-Specific Ranking & Solved Breakdown)
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = req.user;
    const exam = req.query.exam || user.targetExam || 'GATE';

    const examConfigs = {
      GATE: {
        title: 'GATE CS & IT',
        totalQuestions: 540,
        benchmarkPeers: 1480,
        subjects: [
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
        ]
      },
      ISRO: {
        title: 'ISRO Scientist / Engineer',
        totalQuestions: 380,
        benchmarkPeers: 860,
        subjects: [
          "Satellite Networks & Protocols",
          "Real-Time OS & Embedded Systems",
          "Computer Architecture & Space Avionics",
          "Advanced Algorithms & Optimization",
          "Data Structures & Graphs",
          "Fault-Tolerant Computing & Reliability",
          "Digital Logic & Microprocessors",
          "Applied Mathematics & Physics"
        ]
      },
      BARC: {
        title: 'BARC OCES / DGFS Scientific Officer',
        totalQuestions: 320,
        benchmarkPeers: 620,
        subjects: [
          "Nuclear Reactor Computing & Control",
          "High-Performance Computing & Parallel Systems",
          "Cryptography, Security & Algorithms",
          "Operating Systems & Process Scheduling",
          "Large-Scale Distributed Databases",
          "Digital Electronics & Hardware Description",
          "Scientific Computing & Numerical Analysis"
        ]
      },
      UGCNET: {
        title: 'UGC NET Computer Science',
        totalQuestions: 450,
        benchmarkPeers: 1120,
        subjects: [
          "Discrete Structures & Optimization",
          "Computer System Architecture",
          "Programming & Software Engineering",
          "Database Management Systems",
          "Operating Systems & Linux",
          "Data Communication & Computer Networks",
          "Artificial Intelligence & Soft Computing",
          "Theory of Computation & Compilers",
          "Web Technologies & Cloud Computing"
        ]
      },
      NIELIT: {
        title: 'NIELIT Scientist-B & Technical Officer',
        totalQuestions: 290,
        benchmarkPeers: 530,
        subjects: [
          "Digital Logic & Microcontrollers",
          "Computer Architecture & Organization",
          "Operating Systems & System Programming",
          "Data Communication & Cyber Security",
          "Data Structures & Algorithmic Problem Solving",
          "Engineering Mathematics & General Aptitude"
        ]
      }
    };

    const currentConfig = examConfigs[exam] || examConfigs.GATE;
    const subjectsList = currentConfig.subjects;

    const subjectBreakdown = {};
    subjectsList.forEach(sub => {
      subjectBreakdown[sub] = {
        subject: sub,
        solvedCount: 0,
        correctCount: 0
      };
    });

    const subjectMapping = {
      "Operating Systems": {
        ISRO: "Real-Time OS & Embedded Systems",
        BARC: "Operating Systems & Process Scheduling",
        UGCNET: "Operating Systems & Linux",
        NIELIT: "Operating Systems & System Programming"
      },
      "Computer Networks": {
        ISRO: "Satellite Networks & Protocols",
        BARC: "Cryptography, Security & Algorithms",
        UGCNET: "Data Communication & Computer Networks",
        NIELIT: "Data Communication & Cyber Security"
      },
      "Digital Logic & Computer Organization": {
        ISRO: "Computer Architecture & Space Avionics",
        BARC: "Digital Electronics & Hardware Description",
        UGCNET: "Computer System Architecture",
        NIELIT: "Computer Architecture & Organization"
      },
      "Digital Logic & COA": {
        ISRO: "Computer Architecture & Space Avionics",
        BARC: "Digital Electronics & Hardware Description",
        UGCNET: "Computer System Architecture",
        NIELIT: "Computer Architecture & Organization"
      },
      "Algorithms": {
        ISRO: "Advanced Algorithms & Optimization",
        BARC: "Cryptography, Security & Algorithms",
        UGCNET: "Programming & Software Engineering",
        NIELIT: "Data Structures & Algorithmic Problem Solving"
      },
      "Data Structures": {
        ISRO: "Data Structures & Graphs",
        BARC: "High-Performance Computing & Parallel Systems",
        UGCNET: "Programming & Software Engineering",
        NIELIT: "Data Structures & Algorithmic Problem Solving"
      },
      "DBMS": {
        ISRO: "Fault-Tolerant Computing & Reliability",
        BARC: "Large-Scale Distributed Databases",
        UGCNET: "Database Management Systems",
        NIELIT: "Data Structures & Algorithmic Problem Solving"
      },
      "Theory of Computation": {
        ISRO: "Advanced Algorithms & Optimization",
        BARC: "Scientific Computing & Numerical Analysis",
        UGCNET: "Theory of Computation & Compilers",
        NIELIT: "Data Structures & Algorithmic Problem Solving"
      },
      "Compiler Design": {
        ISRO: "Real-Time OS & Embedded Systems",
        BARC: "High-Performance Computing & Parallel Systems",
        UGCNET: "Theory of Computation & Compilers",
        NIELIT: "Operating Systems & System Programming"
      },
      "Engineering Mathematics": {
        ISRO: "Applied Mathematics & Physics",
        BARC: "Scientific Computing & Numerical Analysis",
        UGCNET: "Discrete Structures & Optimization",
        NIELIT: "Engineering Mathematics & General Aptitude"
      },
      "General Aptitude": {
        ISRO: "Applied Mathematics & Physics",
        BARC: "Scientific Computing & Numerical Analysis",
        UGCNET: "Discrete Structures & Optimization",
        NIELIT: "Engineering Mathematics & General Aptitude"
      }
    };

    const solvedList = user.solvedQuestions || [];
    const effectiveTotalCorrect = Math.max(
      solvedList.filter(s => s.isCorrect !== false).length,
      user.stats?.totalCorrect || 0
    );

    solvedList.forEach(item => {
      let targetSub = null;
      if (subjectsList.includes(item.subject)) {
        targetSub = item.subject;
      } else if (item.subject && subjectMapping[item.subject] && subjectMapping[item.subject][exam]) {
        targetSub = subjectMapping[item.subject][exam];
      } else if (item.subject) {
        const lower = item.subject.toLowerCase();
        targetSub = subjectsList.find(s => {
          const sl = s.toLowerCase();
          return (
            (lower.includes('os') && sl.includes('os')) ||
            (lower.includes('network') && sl.includes('network')) ||
            (lower.includes('algorithm') && sl.includes('algorithm')) ||
            (lower.includes('data structure') && sl.includes('data structure')) ||
            (lower.includes('database') && sl.includes('database')) ||
            (lower.includes('math') && sl.includes('math'))
          );
        });
      }

      if (!targetSub) {
        targetSub = subjectsList[0];
      }

      if (subjectBreakdown[targetSub]) {
        subjectBreakdown[targetSub].solvedCount += 1;
        if (item.isCorrect !== false) {
          subjectBreakdown[targetSub].correctCount += 1;
        }
      }
    });

    // Ensure subjectBreakdown count accurately reflects the user's total solved questions
    let currentSubjectSum = Object.values(subjectBreakdown).reduce((acc, curr) => acc + curr.correctCount, 0);
    if (currentSubjectSum < effectiveTotalCorrect) {
      const diff = effectiveTotalCorrect - currentSubjectSum;
      const targetSub = subjectsList[1] || subjectsList[0];
      if (subjectBreakdown[targetSub]) {
        subjectBreakdown[targetSub].solvedCount += diff;
        subjectBreakdown[targetSub].correctCount += diff;
      }
    }

    // Difficulty breakdown (Easy / Medium / Hard)
    const fallbackList = getFallback();
    const qDifficultyMap = new Map();
    fallbackList.forEach(q => {
      if (q.qId && q.difficulty) qDifficultyMap.set(q.qId, q.difficulty);
    });

    let easySolved = 0;
    let medSolved = 0;
    let hardSolved = 0;

    let shouldSaveUser = false;
    solvedList.forEach(item => {
      if (!item.difficulty && item.qId && qDifficultyMap.has(item.qId)) {
        item.difficulty = qDifficultyMap.get(item.qId);
        shouldSaveUser = true;
      }

      if (item.isCorrect !== false) {
        let diff = item.difficulty;
        if (!diff && item.qId) {
          diff = qDifficultyMap.get(item.qId);
        }
        if (diff === 'Easy') easySolved++;
        else if (diff === 'Hard') hardSolved++;
        else medSolved++;
      }
    });

    if (shouldSaveUser) {
      user.save().catch(() => {});
    }

    if (easySolved + medSolved + hardSolved < effectiveTotalCorrect) {
      const remaining = effectiveTotalCorrect - (easySolved + medSolved + hardSolved);
      medSolved += remaining;
    }

    const totalQuestions = currentConfig.totalQuestions || 380;
    const totalEasy = Math.round(totalQuestions * 0.3);
    const totalMed = Math.round(totalQuestions * 0.45);
    const totalHard = totalQuestions - totalEasy - totalMed;

    // Calculate rank among students targeting this specific exam
    let realPeersCount = 0;
    try {
      realPeersCount = await User.countDocuments({ targetExam: exam });
    } catch (e) {
      realPeersCount = 0;
    }

    const totalParticipants = Math.max(currentConfig.benchmarkPeers, realPeersCount);

    let calculatedRank = 0;
    if (user.lastTestRank && user.lastTestRank.rank > 0) {
      calculatedRank = user.lastTestRank.rank;
    } else {
      if (effectiveTotalCorrect > 0) {
        calculatedRank = Math.max(1, Math.min(totalParticipants, Math.round(totalParticipants * Math.exp(-effectiveTotalCorrect / 25))));
      } else {
        calculatedRank = 0; // Unranked
      }
    }

    res.json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        targetExam: user.targetExam || exam,
        hasSelectedExam: !!user.hasSelectedExam,
        avatar: user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}`,
        createdAt: user.createdAt,
        stats: user.stats,
        solvedQuestions: user.solvedQuestions || [],
        lastTestRank: user.lastTestRank || { rank: 0, contestTitle: 'None', totalParticipants: 0 }
      },
      targetExam: exam,
      examTitle: currentConfig.title,
      totalExamQuestions: totalQuestions,
      examSolvedCount: effectiveTotalCorrect,
      totalQuestionsSolved: effectiveTotalCorrect,
      difficultyBreakdown: {
        easy: { solved: easySolved, total: totalEasy },
        medium: { solved: medSolved, total: totalMed },
        hard: { solved: hardSolved, total: totalHard }
      },
      examRankInfo: {
        rank: calculatedRank,
        totalParticipants: totalParticipants,
        rankLabel: calculatedRank > 0 ? `AIR #${calculatedRank}` : 'Unranked',
        peersComparison: `among ${totalParticipants.toLocaleString()} ${currentConfig.title} Aspirants`
      },
      totalAttempted: Math.max(solvedList.length, user.stats?.totalAttempted || 0),
      bookmarksCount: (user.bookmarks || []).length,
      subjectBreakdown: Object.values(subjectBreakdown)
    });
  } catch (err) {
    console.error('Profile fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch detailed profile.' });
  }
});

// POST /api/auth/bookmark (Toggle Bookmark)
router.post('/bookmark', authMiddleware, async (req, res) => {
  try {
    const { qId } = req.body;
    if (!qId) {
      return res.status(400).json({ error: 'Question ID (qId) is required' });
    }

    const user = req.user;
    const bookmarks = user.bookmarks || [];
    const index = bookmarks.indexOf(qId);

    let isBookmarked = false;
    if (index > -1) {
      bookmarks.splice(index, 1);
      isBookmarked = false;
    } else {
      bookmarks.push(qId);
      isBookmarked = true;
    }

    user.bookmarks = bookmarks;
    await user.save();

    res.json({
      success: true,
      isBookmarked,
      bookmarks: user.bookmarks
    });
  } catch (err) {
    console.error('Bookmark toggle error:', err);
    res.status(500).json({ error: 'Failed to update bookmark in MongoDB' });
  }
});

// GET /api/auth/bookmarks (Get Bookmarked Questions)
router.get('/bookmarks', authMiddleware, async (req, res) => {
  try {
    const user = req.user;
    const bookmarkIds = user.bookmarks || [];

    if (bookmarkIds.length === 0) {
      return res.json([]);
    }

    let questions = [];
    try {
      questions = await Question.find({
        $or: [
          { qId: { $in: bookmarkIds } },
          { _id: { $in: bookmarkIds.filter(id => id.length === 24) } }
        ]
      });
    } catch (e) {
      questions = getFallback().filter(q => bookmarkIds.includes(q.qId));
    }

    if (questions.length === 0) {
      questions = getFallback().filter(q => bookmarkIds.includes(q.qId));
    }

    res.json(questions);
  } catch (err) {
    console.error('Bookmarks fetch error:', err);
    res.status(500).json({ error: 'Failed to load saved questions' });
  }
});

module.exports = router;
