const express = require('express');
const router = express.Router();
const TestResult = require('../models/TestResult');

// In-memory fallback history cache
const memoryHistory = [];

// GET /api/history
// Returns user test history log
router.get('/', async (req, res) => {
  try {
    const { userId } = req.query;
    let query = {};
    if (userId && userId !== 'all') {
      query.userId = userId;
    }

    let history = [];
    try {
      history = await TestResult.find(query)
        .select('testTitle difficulty totalQuestions durationMinutes timeSpentSeconds score maxScore percentage accuracy attemptedCount correctCount wrongCount createdAt')
        .sort({ createdAt: -1 });
    } catch (dbErr) {
      history = memoryHistory;
    }

    if (!history || history.length === 0) {
      history = memoryHistory;
    }

    res.json(history);
  } catch (error) {
    console.error('History fetch error:', error);
    res.status(500).json({ error: 'Failed to retrieve test history' });
  }
});

// GET /api/history/:id
// Returns full analysis and question-by-question review for any past test
router.get('/:id', async (req, res) => {
  try {
    let result = null;
    try {
      result = await TestResult.findById(req.params.id);
    } catch (e) {
      result = memoryHistory.find(h => (h._id && h._id.toString() === req.params.id) || h.resultId === req.params.id);
    }

    if (!result) {
      result = memoryHistory.find(h => (h._id && h._id.toString() === req.params.id) || h.resultId === req.params.id);
    }

    if (!result) {
      return res.status(404).json({ error: 'Test result not found' });
    }

    res.json(result);
  } catch (error) {
    console.error('History detail error:', error);
    res.status(500).json({ error: 'Failed to load test details' });
  }
});

module.exports = router;
