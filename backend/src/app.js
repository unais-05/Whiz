const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const secretRoutes = require('./routes/secretRoutes');
const confessionRoutes = require('./routes/confessionRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Create the Express application (the request-handling pipeline)
const app = express();

// ---------------------------------------------------------------------------
// 1. GLOBAL MIDDLEWARE
// ---------------------------------------------------------------------------

// CORS: Browsers block requests between different origins (e.g. Vercel -> Render)
// unless the backend explicitly allows the frontend's origin.
// We strip any trailing `/` so "https://site.app/" and "https://site.app" both match.
const allowedOrigin = (
  process.env.FRONTEND_URL || 'http://localhost:5173'
)
  .trim()
  .replace(/\/+$/, '');

app.use(
  cors({
    origin: allowedOrigin,
  })
);

// Body Parser: Reads incoming JSON bodies and attaches them to `req.body`.
// Without this, `req.body` would be `undefined` on POST/PATCH requests.
app.use(express.json());

// ---------------------------------------------------------------------------
// 2. HEALTH CHECK
// ---------------------------------------------------------------------------

// Does NOT run at startup — Express registers it and waits for GET /api/health
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Whiz API is running',
  });
});

// ---------------------------------------------------------------------------
// 3. FEATURE ROUTES
// ---------------------------------------------------------------------------

app.use('/api/auth', authRoutes);              // -> /api/auth/signup, /login, /me
app.use('/api/secrets', secretRoutes);         // -> /api/secrets/unlock, /, /my, /:id
app.use('/api/confessions', confessionRoutes); // -> /api/confessions, /:id/report
app.use('/api/admin', adminRoutes);            // -> /api/admin/overview, /confessions/:id/toggle-hide

// Export `app` so both server.js (Render/local) and api/index.js (Vercel) can use it
module.exports = app;
