const mongoose = require('mongoose');

// ---------------------------------------------------------------------------
// DATABASE CONNECTION HELPER
// ---------------------------------------------------------------------------

const connectDB = async () => {
  // `mongoose.connection.readyState` values:
  //   0 = disconnected
  //   1 = connected
  //   2 = connecting
  //   3 = disconnecting
  // Reusing an active connection avoids opening duplicates on warm serverless calls
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error('MONGO_URI is missing in .env');
  }

  // Open connection pool to MongoDB Atlas (or local MongoDB)
  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host}`);

  return conn;
};

module.exports = connectDB;
