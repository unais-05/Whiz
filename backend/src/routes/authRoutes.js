const express = require('express');
const { signup, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Create a mini Express router mounted at `/api/auth` in app.js
const router = express.Router();

// Public auth routes
router.post('/signup', signup); // Full path: POST /api/auth/signup
router.post('/login', login);   // Full path: POST /api/auth/login

// Protected route: `protect` runs first -> verifies JWT -> sets req.user -> runs `getMe`
router.get('/me', protect, getMe); // Full path: GET /api/auth/me

module.exports = router;
