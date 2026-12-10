const express = require('express');
const { signup, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// ---------------------------------------------------------------------------
// AUTH ROUTES (Mounted at `/api/auth` in app.js)
// ---------------------------------------------------------------------------

const router = express.Router();

// Public routes
router.post('/signup', signup); // -> POST /api/auth/signup
router.post('/login', login);   // -> POST /api/auth/login

// Protected route: `protect` runs first -> verifies JWT -> sets `req.user` -> runs `getMe`
router.get('/me', protect, getMe); // -> GET /api/auth/me

module.exports = router;
