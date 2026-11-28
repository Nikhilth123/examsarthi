const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./db');
const Question = require('./models/Question');
const { generateFullQuestionBank } = require('./seed/questionsData');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/questions', require('./routes/questions'));
app.use('/api/test', require('./routes/test'));
app.use('/api/history', require('./routes/history'));
app.use('/api/contests', require('./routes/contests'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString(), message: 'GATE Master API is running' });
});

// Auto-seed helper
const autoSeedIfEmpty = async () => {
  try {
    const count = await Question.countDocuments();
    // Check if database has the old unbalanced dataset where almost all questions were Option A
    const optionACount = await Question.countDocuments({ correctAnswer: 'A' });
    const isUnbalanced = count > 0 && (optionACount / count) > 0.4;

    if (count === 0 || isUnbalanced) {
      console.log(`Question collection requires update (Count: ${count}, Option A: ${optionACount}). Refreshing with balanced authentic questions (2000-2026)...`);
      await Question.deleteMany({});
      const allQ = generateFullQuestionBank();
      await Question.insertMany(allQ);
      console.log(`Successfully seeded ${allQ.length} balanced questions with 25% A/B/C/D into MongoDB!`);
    } else {
      console.log(`Found ${count} questions in MongoDB.`);
    }
  } catch (err) {
    console.warn('Auto-seed notice:', err.message);
  }
};

const { execSync } = require('child_process');

// Helper to automatically free port 5000 if a previous zombie process is holding it
const freePortIfBusy = (port) => {
  try {
    if (process.platform === 'win32') {
      const stdout = execSync(`netstat -ano | findstr :${port} | findstr LISTENING`, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] }).trim();
      if (stdout) {
        const lines = stdout.split('\n');
        for (const line of lines) {
          const parts = line.trim().split(/\s+/);
          const pid = parts[parts.length - 1];
          if (pid && pid !== String(process.pid) && pid !== '0') {
            try {
              execSync(`taskkill /F /PID ${pid}`, { stdio: 'ignore' });
              console.log(`Freed port ${port} by terminating previous process PID: ${pid}`);
            } catch (e) {}
          }
        }
      }
    }
  } catch (err) {
    // Port was already free
  }
};

// Start Server
const startServer = async () => {
  freePortIfBusy(PORT);
  await connectDB();
  await autoSeedIfEmpty();

  const server = app.listen(PORT, () => {
    console.log(`===============================================`);
    console.log(`GATE Master Backend Server running on port ${PORT}`);
    console.log(`API URL: http://localhost:${PORT}/api`);
    console.log(`===============================================`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`\n[ERROR] Port ${PORT} is still occupied. Retrying after clearing...`);
      freePortIfBusy(PORT);
      setTimeout(() => {
        app.listen(PORT, () => {
          console.log(`Server successfully started on port ${PORT} after clearing previous instance.`);
        });
      }, 1000);
    } else {
      console.error('Server error:', err);
    }
  });
};

startServer();
