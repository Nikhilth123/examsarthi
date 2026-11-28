const mongoose = require('mongoose');
const Question = require('../models/Question');
const { generateFullQuestionBank } = require('./questionsData');

const seedDB = async () => {
  try {
    const connStr = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/gate_portal';
    await mongoose.connect(connStr);
    console.log('MongoDB connected for seeding...');

    const allQuestions = generateFullQuestionBank();
    console.log(`Generated ${allQuestions.length} GATE questions spanning 2000 to 2026 across all subjects.`);

    // Check existing count
    const existingCount = await Question.countDocuments();
    if (existingCount > 0) {
      console.log(`Database already has ${existingCount} questions. Updating/Refreshing...`);
      await Question.deleteMany({});
    }

    await Question.insertMany(allQuestions);
    console.log(`Successfully seeded ${allQuestions.length} GATE questions into MongoDB!`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

if (require.main === module) {
  seedDB();
}

module.exports = seedDB;
