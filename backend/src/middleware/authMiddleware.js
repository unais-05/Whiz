const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ---------------------------------------------------------------------------
// AUTH PROTECT MIDDLEWARE
// ---------------------------------------------------------------------------
// Acts as a bouncer for logged-in routes (create secret, my secrets, delete).
// If the JWT is valid, it attaches `req.user` and calls `next()`.

const protect = async (req, res, next) => {
  try {
    let token;

    // 1. Extract token from `Authorization` header.
    //    Expected format: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    //    Check `req.headers.authorization && ...` first so `.startsWith()` never runs on `undefined`.
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        status: 'fail',
        message: 'You are not logged in. Please log in to get access.',
      });
    }

    // 2. Verify token signature & expiration using JWT_SECRET.
    //
    //    Example `decoded` object returned by `jwt.verify()`:
    //    {
    //      id: '67582a1f9c4b2e001234abcd', // User's MongoDB `_id` stored when signed
    //      iat: 1796897000,                // Issued At (Unix timestamp in seconds)
    //      exp: 1797501800                 // Expires At (Unix timestamp in seconds, 7d later)
    //    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Confirm the user still exists in MongoDB (in case account was deleted after login).
    //
    //    Example `currentUser` document (`password` is omitted due to `select: false`):
    //    {
    //      _id: ObjectId('67582a1f9c4b2e001234abcd'),
    //      username: 'unais',
    //      email: 'unais@example.com',
    //      createdAt: 2026-12-10T10:00:00.000Z,
    //      updatedAt: 2026-12-10T10:00:00.000Z
    //    }
    const currentUser = await User.findById(decoded.id);

    if (!currentUser) {
      return res.status(401).json({
        status: 'fail',
        message: 'The user belonging to this token no longer exists.',
      });
    }

    // 4. Attach `currentUser` onto `req.user` so downstream routes (`getMe`, `createSecret`)
    //    can read `req.user._id` (local `currentUser` disappears once `protect` finishes).
    req.user = currentUser;
    next();
  } catch (err) {
    // `jwt.verify()` throws if the token is tampered with or expired
    res.status(401).json({
      status: 'fail',
      message: 'Invalid or expired token. Please log in again.',
    });
  }
};

// ---------------------------------------------------------------------------
// [ADMIN] ROLE AUTHORIZATION MIDDLEWARE
// ---------------------------------------------------------------------------
// Checks if the logged-in user's role is allowed (e.g. `restrictTo('admin')`).
// Must ALWAYS run AFTER `protect`, because it relies on `req.user`.

const restrictTo = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({
      status: 'fail',
      message: 'You do not have permission to perform this action.',
    });
  }
  next();
};

module.exports = { protect, restrictTo };
