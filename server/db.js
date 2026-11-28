const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const connStr = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/gate_portal';
    console.log(`Connecting to MongoDB at: ${connStr}`);
    await mongoose.connect(connStr, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    console.log('Ensure MongoDB service is running (or will operate in graceful fallback mode)');
  }
};

module.exports = connectDB;
