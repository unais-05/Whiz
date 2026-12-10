const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// A Mongoose Schema defines the shape, types, and validation rules for documents
// in the "users" MongoDB collection. Note: MongoDB auto-creates `_id` for every document.
const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Please provide a username'],
      unique: true, // Creates a unique index in MongoDB (duplicate throws err.code === 11000)
      trim: true,
      lowercase: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [24, 'Username cannot exceed 24 characters'],
    },
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Hidden from normal queries (User.findOne) unless `.select('+password')` is used
    },
  },
  // Automatically adds `createdAt` and `updatedAt` timestamps to every user document
  { timestamps: true }
);

// Mongoose "pre-save" hook: runs automatically right before User.create() or user.save()
// Example `this` before hashing:
// { _id: ObjectId('...'), username: 'unais', email: 'unais@example.com', password: 'password123' }
userSchema.pre('save', async function () {
  // Only hash if password is new or changed (avoids double-hashing when updating other fields)
  if (!this.isModified('password')) return;

  // 12 salt rounds = strong one-way hash (e.g. "$2b$12$KIX...")
  this.password = await bcrypt.hash(this.password, 12);
});

// Instance method: available on a single `user` document (NOT on the `User` model).
// Usage: `await user.correctPassword('password123')` -> returns `true` or `false`
userSchema.methods.correctPassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// `User` is the Model (represents the entire "users" collection)
module.exports = mongoose.model('User', userSchema);
