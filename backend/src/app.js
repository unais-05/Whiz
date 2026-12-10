const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const secretRoutes = require('./routes/secretRoutes');

// Create the Express application (request-handling pipeline)
const app = express();

// Middleware 1: CORS
// Browsers block requests between different origins (e.g. localhost:5173 -> localhost:5000)
// unless the backend explicitly allows the frontend's origin (strip any trailing `/`).
const allowedOrigin = (
  process.env.FRONTEND_URL || 'http://localhost:5173'
).replace(/\/+$/, '');

app.use(
  cors({
    origin: allowedOrigin,
  })
);

// Middleware 2: Body parser
// Reads incoming JSON request bodies and attaches them to `req.body`.
// Without this, `req.body` would be `undefined` on POST/PATCH requests.
app.use(express.json());

// Health check route (does NOT run at startup; Express registers it and waits for GET /api/health)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Whiz API is running',
  });
});

// Mount feature routers (prefixes every route inside each router file)
app.use('/api/auth', authRoutes);       // -> /api/auth/signup, /api/auth/login, /api/auth/me
app.use('/api/secrets', secretRoutes); // -> /api/secrets/unlock, /api/secrets, /api/secrets/my, /api/secrets/:id

// Export `app` so both server.js (app.listen) and api/index.js (Vercel) can use it
module.exports = app;
