
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI;

    if (!mongoURI) {
      throw new Error('MONGODB_URI is not configured');
    }

    const conn = await mongoose.connect(mongoURI);

    console.log(
      `[DB] MongoDB Connected: ${conn.connection.host}`
    );

  } catch (error) {
    console.error(
      `[DB Error] MongoDB Connection Failure: ${error.message}`
    );

    process.exit(1);
  }
};

module.exports = connectDB;
