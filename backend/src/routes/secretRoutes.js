const express = require('express');
const { rateLimit } = require('express-rate-limit');
const {
  createSecret,
  unlockSecret,
  getMySecrets,
  deleteSecret,
} = require('../controllers/secretController');
const { protect } = require('../middleware/authMiddleware');

// ---------------------------------------------------------------------------
// SECRET ROUTES (Mounted at `/api/secrets` in app.js)
// ---------------------------------------------------------------------------

const router = express.Router();

// Rate limiter prevents brute-force guessing of `phrase--code` keys
const unlockLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15-minute window
  max: 30,                  // Max 30 unlock attempts per IP per window
  message: {
    status: 'fail',
    message: 'Too many unlock attempts. Please try again in 15 minutes.',
  },
});

// Public route: anyone with `phrase--code` can unlock a secret
router.post('/unlock', unlockLimiter, unlockSecret);

// Protected routes: `protect` runs before each controller
router.post('/', protect, createSecret);
router.get('/my', protect, getMySecrets);
router.delete('/:id', protect, deleteSecret);

module.exports = router;
