const dotenv = require('dotenv');
const app = require('./app');
const connectDB = require('./config/db');

// ---------------------------------------------------------------------------
// 1. LOAD ENVIRONMENT VARIABLES
// ---------------------------------------------------------------------------

// Reads key=value pairs from `.env` (PORT, MONGO_URI, JWT_SECRET, etc.) into `process.env`
dotenv.config();

const PORT = process.env.PORT || 5000;

// ---------------------------------------------------------------------------
// 2. START SERVER (Local & Render entry point)
// ---------------------------------------------------------------------------

const startServer = async () => {
  try {
    // Connect to MongoDB BEFORE opening the HTTP port so no request ever hits an unready DB
    await connectDB();

    // Node hands every incoming HTTP request on PORT straight to our Express `app`
    app.listen(PORT, () => {
      console.log(`Whiz server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);

    // Exit code 1 signals to the OS / nodemon / Render that startup failed
    process.exit(1);
  }
};

startServer();
