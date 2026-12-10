const User = require('../models/User');
const Secret = require('../models/Secret');
const Confession = require('../models/Confession');

// ---------------------------------------------------------------------------
// [ADMIN] GET ADMIN OVERVIEW (Protected + Admin Only -> GET /api/admin/overview)
// ---------------------------------------------------------------------------
// Returns analytics, all users, all secret phrases/keys, and reported/hidden confessions.

const getAdminOverview = async (req, res) => {
  try {
    const [
      totalUsers,
      totalSecrets,
      totalConfessions,
      hiddenConfessions,
      users,
      secrets,
      reportedConfessions,
    ] = await Promise.all([
      User.countDocuments(),
      Secret.countDocuments(),
      Confession.countDocuments(),
      Confession.countDocuments({ isHidden: true }),
      User.find()
        .sort('-createdAt')
        .select('username email role createdAt'),
      // Populate creator's username/email, and NEVER select encrypted `message`
      Secret.find()
        .sort('-createdAt')
        .select('phrase lookupKey burnAfterReading burnAfterSeconds views createdAt creator')
        .populate('creator', 'username email'),
      // Find confessions that have at least 1 report OR are currently hidden
      Confession.find({
        $or: [{ 'reports.0': { $exists: true } }, { isHidden: true }],
      })
        .sort('-createdAt')
        .populate('reports.reporter', 'username email'),
    ]);

    const openReportsCount = reportedConfessions.reduce(
      (sum, c) => sum + (c.isHidden ? 0 : c.reports.length),
      0
    );

    // Example `data` returned to Admin Dashboard:
    // {
    //   analytics: { totalUsers: 12, totalSecrets: 8, totalConfessions: 23, hiddenConfessions: 1, openReportsCount: 2 },
    //   users: [{ _id: '...', username: 'unais', email: '...', role: 'admin', createdAt: ... }],
    //   secrets: [{ _id: '...', phrase: 'bluemoon', lookupKey: 'bluemoon--a9f2c', creator: { username: 'unais', email: '...' } }],
    //   reportedConfessions: [{ _id: '...', text: '...', isHidden: false, reports: [{ reason: 'Spam', message: '...', reporter: { username: '...' } }] }]
    // }
    res.status(200).json({
      status: 'success',
      data: {
        analytics: {
          totalUsers,
          totalSecrets,
          totalConfessions,
          hiddenConfessions,
          openReportsCount,
        },
        users,
        secrets,
        reportedConfessions,
      },
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Could not load admin dashboard',
    });
  }
};

// ---------------------------------------------------------------------------
// [ADMIN] HIDE / UNHIDE CONFESSION (PATCH /api/admin/confessions/:id/toggle-hide)
// ---------------------------------------------------------------------------

const toggleHideConfession = async (req, res) => {
  try {
    const confession = await Confession.findById(req.params.id);
    if (!confession) {
      return res.status(404).json({
        status: 'fail',
        message: 'Confession not found',
      });
    }

    confession.isHidden = !confession.isHidden;
    await confession.save();

    // Example `data` returned to Admin Dashboard:
    // {
    //   analytics: { totalUsers: 12, totalSecrets: 8, totalConfessions: 23, hiddenConfessions: 1, openReportsCount: 2 },
    //   users: [{ _id: '...', username: 'unais', email: '...', role: 'admin', createdAt: ... }],
    //   secrets: [{ _id: '...', phrase: 'bluemoon', lookupKey: 'bluemoon--a9f2c', creator: { username: 'unais', email: '...' } }],
    //   reportedConfessions: [{ _id: '...', text: '...', isHidden: false, reports: [{ reason: 'Spam', message: '...', reporter: { username: '...' } }] }]
    // }
    res.status(200).json({
      status: 'success',
      data: {
        id: confession._id,
        isHidden: confession.isHidden,
      },
    });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid confession ID',
      });
    }

    res.status(500).json({
      status: 'error',
      message: 'Could not update confession visibility',
    });
  }
};

module.exports = { getAdminOverview, toggleHideConfession };
