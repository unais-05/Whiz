const dotenv = require('dotenv');
const app = require('./app');
const connectDB = require('./config/db');

// 1. Load variables from .env (PORT, MONGO_URI, JWT_SECRET, etc.) into process.env
dotenv.config();

const PORT = process.env.PORT || 5000;

// 2. Entry point for local development & traditional hosts (like Render).
//    Notice we connect to MongoDB BEFORE opening the HTTP port so no request
//    ever hits a disconnected database.
const startServer = async () => {
  try {
    await connectDB();

    // Node hands every incoming HTTP request on PORT straight to our Express `app`
    app.listen(PORT, () => {
      console.log(`Whiz server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    // Exit code 1 tells the OS / nodemon that the process stopped due to an error
    process.exit(1);
  }
};

startServer();
