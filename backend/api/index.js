const dotenv = require('dotenv');
const app = require('../src/app');
const connectDB = require('../src/config/db');

dotenv.config();

// ---------------------------------------------------------------------------
// VERCEL SERVERLESS ENTRY POINT (Alternative to server.js `app.listen()`)
// ---------------------------------------------------------------------------
// On every incoming request, ensures MongoDB is connected (reusing warm
// connections) and hands `(req, res)` directly to our Express `app`.

module.exports = async (req, res) => {
  await connectDB();
  return app(req, res);
};
