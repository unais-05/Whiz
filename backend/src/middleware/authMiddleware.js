const jwt = require('jsonwebtoken');
const User = require('../models/User');

// `protect` middleware acts as a bouncer for logged-in routes (create secret, my secrets, delete).
// If valid, it attaches `req.user` and calls `next()` to pass control to the route handler.
const protect = async (req, res, next) => {
  try {
    let token;

    // 1. Extract the JWT from the Authorization header.
    // Expected header format: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    // We check `req.headers.authorization && ...` first so `.startsWith()` never runs on `undefined`.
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

    // 2. Verify the token signature using JWT_SECRET and check expiration.
    // Example `decoded` object returned by jwt.verify():
    // {
    //   id: '67582a1f9c4b2e001234abcd', // User's MongoDB _id stored when token was signed
    //   iat: 1796897000,                // Issued At (Unix timestamp in seconds)
    //   exp: 1797501800                 // Expires At (Unix timestamp in seconds, 7d later)
    // }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Confirm the user still exists in MongoDB (in case account was deleted after login).
    // Example `currentUser` document (notice `password` is excluded because of `select: false`):
    // {
    //   _id: ObjectId('67582a1f9c4b2e001234abcd'),
    //   username: 'unais',
    //   email: 'unais@example.com',
    //   createdAt: 2026-12-10T10:00:00.000Z,
    //   updatedAt: 2026-12-10T10:00:00.000Z
    // }
    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
      return res.status(401).json({
        status: 'fail',
        message: 'The user belonging to this token no longer exists.',
      });
    }

    // 4. Attach `currentUser` onto `req.user` so downstream controllers (`getMe`, `createSecret`)
    //    can access `req.user._id` (local `currentUser` would disappear once `protect` finishes).
    req.user = currentUser;
    next();
  } catch (err) {
    // jwt.verify throws JsonWebTokenError or TokenExpiredError if tampered/expired
    res.status(401).json({
      status: 'fail',
      message: 'Invalid or expired token. Please log in again.',
    });
  }
};

module.exports = { protect };
