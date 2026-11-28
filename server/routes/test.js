const express = require('express');
const router = express.Router();
const Question = require('../models/Question');
const TestResult = require('../models/TestResult');
const User = require('../models/User');
const { generateFullQuestionBank } = require('../seed/questionsData');

let fallbackQuestions = null;
const getFallback = () => {
  if (!fallbackQuestions) fallbackQuestions = generateFullQuestionBank();
  return fallbackQuestions;
};

// POST /api/test/generate
// Custom test generation based on number of questions, duration, and difficulty ratio
router.post('/generate', async (req, res) => {
  try {
    const {
      totalQuestions = 15,
      durationMinutes = 30,
      difficulty = 'Medium', // 'Easy' | 'Medium' | 'Hard'
      subjects = [], // Empty means all
      years = []
    } = req.body;

    const count = parseInt(totalQuestions) || 15;

    // Define difficulty ratios as specified by the user:
    // If Hard: select good/hard questions (75% Hard, 25% Medium)
    // If Medium: select some good and some easy (40% Medium, 30% Hard, 30% Easy)
    // If Easy: mostly easy with very few good questions (75% Easy, 20% Medium, 5% Hard)
    let hardCount = 0;
    let mediumCount = 0;
    let easyCount = 0;

    if (difficulty === 'Hard') {
      hardCount = Math.ceil(count * 0.75);
      mediumCount = count - hardCount;
      easyCount = 0;
    } else if (difficulty === 'Easy') {
      easyCount = Math.ceil(count * 0.75);
      mediumCount = Math.floor(count * 0.20);
      hardCount = count - (easyCount + mediumCount);
    } else {
      // Medium
      mediumCount = Math.floor(count * 0.40);
      hardCount = Math.floor(count * 0.30);
      easyCount = count - (mediumCount + hardCount);
    }

    // Support cross-exam subject mapping (e.g. ISRO/BARC/NET subject -> Question bank subject)
    const reverseSubjectMapping = {
      // OS
      "Real-Time OS & Embedded Systems": "Operating Systems",
      "Operating Systems & Process Scheduling": "Operating Systems",
      "Operating Systems & Linux": "Operating Systems",
      "Operating Systems & System Programming": "Operating Systems",
      // Networks
      "Satellite Networks & Protocols": "Computer Networks",
      "Cryptography, Security & Algorithms": "Computer Networks",
      "Data Communication & Computer Networks": "Computer Networks",
      "Data Communication & Cyber Security": "Computer Networks",
      // Architecture
      "Computer Architecture & Space Avionics": "Digital Logic & Computer Organization",
      "Digital Electronics & Hardware Description": "Digital Logic & Computer Organization",
      "Computer System Architecture": "Digital Logic & Computer Organization",
      "Computer Architecture & Organization": "Digital Logic & Computer Organization",
      // Algorithms
      "Advanced Algorithms & Optimization": "Algorithms",
      "High-Performance Computing & Parallel Systems": "Algorithms",
      "Programming & Software Engineering": "Algorithms",
      "Data Structures & Algorithmic Problem Solving": "Algorithms",
      // Data Structures
      "Data Structures & Graphs": "Data Structures",
      // DBMS
      "Fault-Tolerant Computing & Reliability": "DBMS",
      "Large-Scale Distributed Databases": "DBMS",
      "Database Management Systems": "DBMS",
      // Mathematics & Aptitude
      "Applied Mathematics & Physics": "Engineering Mathematics",
      "Scientific Computing & Numerical Analysis": "Engineering Mathematics",
      "Discrete Structures & Optimization": "Engineering Mathematics",
      "Engineering Mathematics & General Aptitude": "Engineering Mathematics"
    };

    let targetSubjects = [];
    if (subjects && subjects.length > 0 && !subjects.includes('All')) {
      subjects.forEach(s => {
        targetSubjects.push(s);
        if (reverseSubjectMapping[s]) targetSubjects.push(reverseSubjectMapping[s]);
      });
    }

    // Query questions
    let allCandidates = [];
    try {
      const matchCriteria = {};
      if (targetSubjects.length > 0) {
        matchCriteria.subject = { $in: targetSubjects };
      }
      allCandidates = await Question.find(matchCriteria);
      if (allCandidates.length === 0) {
        allCandidates = getFallback();
      }
    } catch (e) {
      allCandidates = getFallback();
    }

    if (targetSubjects.length > 0) {
      const filtered = allCandidates.filter(q => targetSubjects.includes(q.subject));
      if (filtered.length > 0) allCandidates = filtered;
    }

    if (allCandidates.length === 0) {
      allCandidates = getFallback();
    }

    const hardPool = allCandidates.filter(q => q.difficulty === 'Hard');
    const medPool = allCandidates.filter(q => q.difficulty === 'Medium');
    const easyPool = allCandidates.filter(q => q.difficulty === 'Easy');

    const shuffle = arr => [...arr].sort(() => Math.random() - 0.5);

    const selectedHard = shuffle(hardPool).slice(0, hardCount);
    const selectedMed = shuffle(medPool).slice(0, mediumCount);
    const selectedEasy = shuffle(easyPool).slice(0, easyCount);

    let combined = [...selectedHard, ...selectedMed, ...selectedEasy];

    // If still short of count due to specific pool shortage, fill from remaining
    if (combined.length < count) {
      const allFallback = getFallback();
      const remaining = allCandidates.concat(allFallback).filter(q => !combined.some(c => (c.qId || c._id) === (q.qId || q._id)));
      combined = [...combined, ...shuffle(remaining).slice(0, count - combined.length)];
    }

    combined = shuffle(combined).slice(0, count);

    // CRITICAL: Strip correctAnswer and solution from client response during the test
    const sanitizedQuestions = combined.map((q, idx) => ({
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
      natRange: q.type === 'NAT' ? true : undefined // hint that it's NAT without revealing value
    }));

    res.json({
      testSessionId: 'test_' + Date.now(),
      totalQuestions: sanitizedQuestions.length,
      durationMinutes: parseInt(durationMinutes) || 30,
      difficulty,
      questions: sanitizedQuestions
    });
  } catch (error) {
    console.error('Test generate error:', error);
    res.status(500).json({ error: 'Failed to generate test' });
  }
});

// POST /api/test/submit
// Evaluates test, computes score, subject-wise analysis, areas of improvement, full solutions
router.post('/submit', async (req, res) => {
  try {
    const {
      userId = 'guest',
      testTitle = 'GATE Custom Mock Test',
      difficulty = 'Medium',
      totalQuestions,
      durationMinutes,
      timeSpentSeconds = 0,
      responses = {} // { [questionId or qId]: answer }
    } = req.body;

    // Collect question IDs
    const questionIds = Object.keys(responses);
    let allQuestionsInTest = [];

    // Fetch all test questions with complete solutions & correct answers
    try {
      const qIdsList = Object.keys(responses);
      const dbQuestions = await Question.find({
        $or: [
          { _id: { $in: qIdsList.filter(id => id.length === 24) } },
          { qId: { $in: qIdsList } }
        ]
      });

      if (dbQuestions && dbQuestions.length > 0) {
        allQuestionsInTest = dbQuestions;
      } else {
        allQuestionsInTest = getFallback();
      }
    } catch (e) {
      allQuestionsInTest = getFallback();
    }

    // Map by qId and _id
    const qMap = new Map();
    allQuestionsInTest.forEach(q => {
      if (q._id) qMap.set(q._id.toString(), q);
      if (q.qId) qMap.set(q.qId, q);
    });

    // Also look up in fallback if any is missing
    getFallback().forEach(q => {
      if (!qMap.has(q.qId)) qMap.set(q.qId, q);
    });

    let totalMarks = 0;
    let maxMarks = 0;
    let attempted = 0;
    let correct = 0;
    let wrong = 0;
    let unattempted = 0;

    const subjectMap = {};
    const questionResults = [];
    const weakTopics = [];

    for (const [idKey, userAns] of Object.entries(responses)) {
      const q = qMap.get(idKey);
      if (!q) continue;

      const marks = q.marks || 1;
      maxMarks += marks;

      const isAnswered = userAns !== null && userAns !== undefined && userAns !== '';
      let isCorrect = false;
      let marksAwarded = 0;
      let status = 'unattempted';

      if (!isAnswered) {
        unattempted++;
        status = 'unattempted';
        marksAwarded = 0;
      } else {
        attempted++;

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
            const sortedUser = [...userAns].sort();
            const sortedCorrect = [...q.correctAnswer].sort();
            isCorrect = JSON.stringify(sortedUser) === JSON.stringify(sortedCorrect);
          }
        } else {
          // Standard MCQ
          isCorrect = String(userAns).trim().toUpperCase() === String(q.correctAnswer).trim().toUpperCase();
        }

        if (isCorrect) {
          correct++;
          status = 'correct';
          marksAwarded = marks;
          totalMarks += marks;
        } else {
          wrong++;
          status = 'wrong';
          // GATE negative marking: 1-mark MCQ = -1/3, 2-mark MCQ = -2/3. MSQ/NAT = 0 negative
          if (q.type === 'MCQ') {
            const neg = marks === 2 ? (2 / 3) : (1 / 3);
            marksAwarded = -Number(neg.toFixed(2));
            totalMarks -= neg;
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
    }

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

    // Generate Areas of Improvement
    const areasOfImprovement = [];
    subjectBreakdown.forEach(sub => {
      if (sub.status === 'Needs Focus' || sub.wrong > sub.correct) {
        const relatedWeak = weakTopics.filter(w => w.subject === sub.subject);
        const topicNames = [...new Set(relatedWeak.map(w => w.topic))].join(', ') || 'Core concepts';
        
        areasOfImprovement.push({
          subject: sub.subject,
          topic: topicNames,
          severity: sub.accuracy < 30 ? 'High' : 'Medium',
          message: `Accuracy in ${sub.subject} was only ${sub.accuracy}%. You got ${sub.wrong} question(s) incorrect.`,
          recommendedAction: `Prioritize revision of ${topicNames}. Practice at least 20 PYQs specifically on this topic in Practice Mode.`
        });
      }
    });

    if (areasOfImprovement.length === 0 && wrong > 0) {
      areasOfImprovement.push({
        subject: 'General Review',
        topic: 'Speed & Accuracy',
        severity: 'Low',
        message: 'Good overall performance! Minor calculation or conceptual slips observed.',
        recommendedAction: 'Carefully review the detailed solutions for the few questions missed below.'
      });
    }

    const finalScore = Number(Math.max(0, totalMarks).toFixed(2));
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    const percentage = maxMarks > 0 ? Math.round((finalScore / maxMarks) * 100) : 0;

    // Create TestResult record
    const resultDoc = new TestResult({
      userId: userId || 'guest',
      testTitle: testTitle || 'Custom GATE Test',
      difficulty: difficulty || 'Medium',
      totalQuestions: questionResults.length,
      durationMinutes: durationMinutes || 30,
      timeSpentSeconds,
      score: finalScore,
      maxScore: maxMarks,
      percentage,
      accuracy,
      attemptedCount: attempted,
      correctCount: correct,
      wrongCount: wrong,
      unattemptedCount: unattempted,
      subjectBreakdown,
      areasOfImprovement,
      questionResults
    });

    let savedResult = null;
    try {
      savedResult = await resultDoc.save();
    } catch (dbErr) {
      console.warn('MongoDB save warning, proceeding with in-memory result object:', dbErr.message);
      savedResult = resultDoc;
    }

    // Update user stats and solved questions if logged in
    if (userId && userId !== 'guest' && userId.length === 24) {
      try {
        const userObj = await User.findById(userId);
        if (userObj) {
          const correctSolved = questionResults
            .filter(qr => qr.status === 'answered' && qr.isCorrect)
            .map(qr => ({
              qId: qr.qId,
              subject: qr.subject,
              difficulty: qr.difficulty,
              isCorrect: true,
              solvedAt: new Date()
            }));

          if (correctSolved.length > 0) {
            userObj.solvedQuestions.push(...correctSolved);
          }

          userObj.stats.totalAttempted += attempted;
          userObj.stats.totalCorrect += correct;
          userObj.stats.totalWrong += wrong;
          userObj.stats.testsTaken += 1;
          userObj.stats.averageAccuracy = userObj.stats.totalAttempted > 0
            ? Math.round((userObj.stats.totalCorrect / userObj.stats.totalAttempted) * 100)
            : 0;

          await userObj.save();
        }
      } catch (err) {
        console.error('Error updating user stats on test submit:', err);
      }
    }

    res.json({
      resultId: savedResult._id ? savedResult._id.toString() : 'res_' + Date.now(),
      score: finalScore,
      maxScore: maxMarks,
      percentage,
      accuracy,
      attemptedCount: attempted,
      correctCount: correct,
      wrongCount: wrong,
      unattemptedCount: unattempted,
      timeSpentSeconds,
      subjectBreakdown,
      areasOfImprovement,
      questionResults,
      createdAt: savedResult.createdAt
    });
  } catch (error) {
    console.error('Test submit error:', error);
    res.status(500).json({ error: 'Failed to evaluate test' });
  }
});

module.exports = router;
