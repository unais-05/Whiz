const mongoose = require('mongoose');

// ---------------------------------------------------------------------------
// SECRET SCHEMA
// ---------------------------------------------------------------------------
// Example document saved in the "secrets" collection:
// {
//   _id: ObjectId('67583b129c4b2e001234ef99'),
//   message: '5ceed929352a349b31c472d4:9f0e2bcf...:4e61e5b7...', // AES-256-GCM encrypted!
//   phrase: 'bluemoon',
//   code: 'a9f2c',
//   lookupKey: 'bluemoon--a9f2c',
//   creator: ObjectId('67582a1f9c4b2e001234abcd'), // References User._id
//   burnAfterReading: false,
//   burnAfterSeconds: 30,
//   views: 2,
//   createdAt: 2026-12-10T10:30:00.000Z,
//   updatedAt: 2026-12-10T10:35:00.000Z
// }

const secretSchema = new mongoose.Schema(
  {
    message: {
      type: String,
      required: [true, 'Please provide a secret message'],
      // Stored as "iv:authTag:ciphertext" hex string.
      // Plain-text spaces are allowed and preserved before encryption.
    },

    phrase: {
      type: String,
      required: [true, 'Please provide a secret phrase'],
      trim: true,
      lowercase: true,
      minlength: [3, 'Secret phrase must be at least 3 characters'],
      maxlength: [60, 'Secret phrase cannot exceed 60 characters'],
      validate: {
        // Reject any whitespace inside the phrase (e.g. "blue moon" fails, "bluemoon" passes)
        validator: (val) => !/\s/.test(val),
        message: 'Secret phrase cannot contain spaces',
      },
    },

    code: {
      type: String,
      required: true, // Auto-generated 5-char hex suffix (e.g. "a9f2c")
    },

    lookupKey: {
      type: String,
      required: true,
      unique: true, // Prevents collisions even if two users pick the same phrase
      lowercase: true,
      index: true,  // Indexed for fast O(1) lookup in unlockSecret
    },

    creator: {
      // Stores the creator's User `_id` (never returned to public readers!)
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    burnAfterReading: {
      type: Boolean,
      default: false, // If true, deleted from MongoDB right after 1 unlock
    },

    burnAfterSeconds: {
      type: Number,
      default: 30, // Frontend ash countdown timer (default 30 seconds)
      min: [5, 'Burn time must be at least 5 seconds'],
      max: [3600, 'Burn time cannot exceed 3600 seconds'],
    },

    views: {
      type: Number,
      default: 0,
    },

    // Tracks each device's individual burn countdown so the same device
    // cannot re-open a secret after its burn timer expires (works on shared Wi-Fi!)
    viewerTimers: [
      {
        deviceHash: { type: String, required: true },
        expiresAt: { type: Date, required: true },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Secret', secretSchema);
