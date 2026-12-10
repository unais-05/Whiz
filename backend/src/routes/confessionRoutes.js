const express = require('express');
const { rateLimit } = require('express-rate-limit');
const {
  getConfessions,
  createConfession,
  reportConfession,
  likeConfession,
} = require('../controllers/confessionController');
const { protect } = require('../middleware/authMiddleware');

// ---------------------------------------------------------------------------
// [CONFESSION WALL] ROUTES (Mounted at `/api/confessions` in app.js)
// ---------------------------------------------------------------------------

const router = express.Router();

// Rate limiter prevents anonymous spam flooding the public confession wall
const postLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15,                  // Max 15 confessions per IP per window
  message: {
    status: 'fail',
    message: 'Too many confessions posted. Please wait a bit before posting again.',
  },
});

// Public routes (no login needed)
router.get('/', getConfessions);
router.post('/', postLimiter, createConfession);
router.post('/:id/like', likeConfession);

// Protected route (login required to report a confession)
router.post('/:id/report', protect, reportConfession);

module.exports = router;
