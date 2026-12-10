const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// ---------------------------------------------------------------------------
// USER SCHEMA
// ---------------------------------------------------------------------------
// Defines the shape & validation rules for the "users" collection.
// Note: MongoDB automatically generates `_id` for every saved document.

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Please provide a username'],
      unique: true, // Unique index in MongoDB (duplicate throws err.code === 11000)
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
      select: false, // Excluded from queries by default unless `.select('+password')` is used
    },

    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
  },
  // Automatically adds `createdAt` and `updatedAt` fields
  { timestamps: true }
);

// ---------------------------------------------------------------------------
// PRE-SAVE HOOK (Password Hashing)
// ---------------------------------------------------------------------------
// Runs automatically right before `User.create()` or `user.save()` writes to MongoDB.
//
// Example `this` before hashing:
//   {
//     _id: ObjectId('67582a1f9c4b2e001234abcd'),
//     username: 'unais',
//     email: 'unais@example.com',
//     password: 'password123'
//   }

userSchema.pre('save', async function () {
  // Skip hashing if password wasn't created or modified (e.g. updating email later)
  if (!this.isModified('password')) return;

  // 12 salt rounds -> produces a one-way hash like "$2b$12$KIX..."
  this.password = await bcrypt.hash(this.password, 12);
});

// ---------------------------------------------------------------------------
// INSTANCE METHOD (Password Verification)
// ---------------------------------------------------------------------------
// Called on a single `user` document (NOT on the `User` model).
// Usage: `await user.correctPassword('password123')` -> returns `true` or `false`

userSchema.methods.correctPassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// `User` is the Model representing the entire "users" collection
module.exports = mongoose.model('User', userSchema);
