const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const secretRoutes = require('./routes/secretRoutes');

const app = express();

// Allow React frontend to make requests to this API
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  })
);

// Parse incoming JSON request bodies into req.body
app.use(express.json());

// Health check route to verify the server is alive
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Whiz API is running',
  });
});

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/secrets', secretRoutes);

module.exports = app;
