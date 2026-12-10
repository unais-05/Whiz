const express = require('express');
const {
  getAdminOverview,
  toggleHideConfession,
} = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

// ---------------------------------------------------------------------------
// [ADMIN] ROUTES (Mounted at `/api/admin` in app.js)
// ---------------------------------------------------------------------------

const router = express.Router();

// Every route below requires: 1) valid JWT (`protect`) AND 2) `role === 'admin'`
router.use(protect, restrictTo('admin'));

router.get('/overview', getAdminOverview);
router.patch('/confessions/:id/toggle-hide', toggleHideConfession);

module.exports = router;
