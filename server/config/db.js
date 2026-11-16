const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/genecare_db');
    console.log(`[DB] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[DB Error] MongoDB Connection Failure: ${error.message}`);
    // In production we exit process, but for dev fallback we log clearly
  }
};

module.exports = connectDB;
