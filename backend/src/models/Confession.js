const mongoose = require('mongoose');

// ---------------------------------------------------------------------------
// [CONFESSION WALL] CONFESSION SCHEMA
// ---------------------------------------------------------------------------
// Example document saved in the "confessions" collection:
// {
//   _id: ObjectId('67584c...'),
//   from: 'Anonymous',
//   to: 'Library 3rd floor',
//   hintBranch: 'CSA',
//   hintYear: '2nd Year',
//   hintGender: 'Male',
//   text: 'You dropped your pen and smiled, made my whole week.',
//   isHidden: false,
//   reports: [
//     {
//       reporter: ObjectId('67582a1f9c4b2e001234abcd'),
//       reason: 'Harassment',
//       message: 'Targets someone in our class',
//       createdAt: 2026-12-10T11:00:00.000Z
//     }
//   ],
//   createdAt: 2026-12-10T10:45:00.000Z,
//   updatedAt: 2026-12-10T11:00:00.000Z
// }

const reportSchema = new mongoose.Schema(
  {
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reason: {
      type: String,
      required: [true, 'Please select a report reason'],
      trim: true,
      maxlength: [80, 'Reason cannot exceed 80 characters'],
    },
    message: {
      type: String,
      required: [true, 'Please provide details for your report'],
      trim: true,
      maxlength: [500, 'Report message cannot exceed 500 characters'],
    },
  },
  { timestamps: true }
);

const confessionSchema = new mongoose.Schema(
  {
    from: {
      type: String,
      trim: true,
      default: 'Anonymous',
      maxlength: [60, 'From name cannot exceed 60 characters'],
    },

    to: {
      type: String,
      trim: true,
      default: '',
      maxlength: [60, 'To name cannot exceed 60 characters'],
    },

    hintBranch: {
      type: String,
      trim: true,
      default: '',
    },

    hintYear: {
      type: String,
      trim: true,
      default: '',
    },

    hintGender: {
      type: String,
      trim: true,
      default: '',
    },

    text: {
      type: String,
      required: [true, 'Please write a confession'],
      trim: true,
      minlength: [5, 'Confession must be at least 5 characters'],
      maxlength: [500, 'Confession cannot exceed 500 characters'],
    },

    isHidden: {
      type: Boolean,
      default: false, // Admin can toggle this to hide a confession from the public wall
    },

    likes: {
      type: Number,
      default: 0, // Public heart/relatable reaction count
    },

    likedBy: {
      type: [String],
      default: [], // SHA-256 hashed deviceIds so each device can like a post only once
      select: false,
    },

    reports: [reportSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Confession', confessionSchema);
