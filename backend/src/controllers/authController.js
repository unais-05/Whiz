const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ---------------------------------------------------------------------------
// HELPERS
// ---------------------------------------------------------------------------

// Signs a JWT containing only the user's MongoDB `_id`.
// Example returned token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY3..."
const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// Formats auth responses cleanly without ever exposing `user.password`
const sendAuthResponse = (user, statusCode, res) => {
  const token = signToken(user._id);

  // Example JSON sent to frontend:
  // {
  //   status: 'success',
  //   token: 'eyJhbGci...',
  //   data: {
  //     user: { id: '67582a1f...', username: 'unais', email: 'unais@example.com' }
  //   }
  // }
  res.status(statusCode).json({
    status: 'success',
    token,
    data: {
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    },
  });
};

// ---------------------------------------------------------------------------
// CONTROLLERS
// ---------------------------------------------------------------------------

// POST /api/auth/signup
const signup = async (req, res) => {
  try {
    // Example req.body:
    // { username: 'unais', email: 'unais@example.com', password: 'password123' }
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        status: 'fail',
        message: 'Username, email, and password are required',
      });
    }

    const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const role = adminEmail && email.trim().toLowerCase() === adminEmail ? 'admin' : 'user';

    // `User.create` triggers the `pre('save')` hook in User.js to hash `password`
    const newUser = await User.create({ username, email, password, role });
    sendAuthResponse(newUser, 201, res);
  } catch (err) {
    // MongoDB duplicate key error (code 11000) when username or email already exists
    // Example `err.keyValue`: { email: 'unais@example.com' }
    if (err.code === 11000) {
      const field = Object.keys(err.keyValue)[0];
      return res.status(409).json({
        status: 'fail',
        message: `That ${field} is already taken`,
      });
    }

    // Mongoose validation error (e.g. password < 6 chars)
    if (err.name === 'ValidationError') {
      const message = Object.values(err.errors)
        .map((e) => e.message)
        .join(', ');
      return res.status(400).json({ status: 'fail', message });
    }

    res.status(500).json({
      status: 'error',
      message: 'Something went wrong during signup',
    });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    // Example req.body:
    // { email: 'unais@example.com', password: 'password123' }
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        status: 'fail',
        message: 'Please provide email and password',
      });
    }

    // `.select('+password')` temporarily includes `password` (normally hidden by `select: false`)
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    // Verify password using the instance method defined in User.js
    if (!user || !(await user.correctPassword(password))) {
      return res.status(401).json({
        status: 'fail',
        message: 'Incorrect email or password',
      });
    }

    // Automatically promote to admin if email matches ADMIN_EMAIL in .env
    const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    if (adminEmail && user.email === adminEmail && user.role !== 'admin') {
      user.role = 'admin';
      await user.save({ validateBeforeSave: false });
    }

    sendAuthResponse(user, 200, res);
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Something went wrong during login',
    });
  }
};

// GET /api/auth/me (Protected -> `req.user` was attached by `protect`)
const getMe = (req, res) => {
  res.status(200).json({
    status: 'success',
    data: {
      user: req.user,
    },
  });
};

module.exports = { signup, login, getMe };
