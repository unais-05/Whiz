const express = require('express');
const rateLimit = require('express-rate-limit');
const {
  createSecret,
  unlockSecret,
  getMySecrets,
  deleteSecret,
} = require('../controllers/secretController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Limit brute-force attempts on public secret unlocking
const unlockLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // max 30 unlock attempts per IP per 15 mins
  message: {
    status: 'fail',
    message: 'Too many unlock attempts. Please try again in 15 minutes.',
  },
});

// Public route: anyone with phrase--code can unlock a secret
router.post('/unlock', unlockLimiter, unlockSecret);

// Protected routes: require logged-in user
router.post('/', protect, createSecret);
router.get('/my', protect, getMySecrets);
router.delete('/:id', protect, deleteSecret);

module.exports = router;
