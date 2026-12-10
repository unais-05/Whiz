const mongoose = require('mongoose');

const secretSchema = new mongoose.Schema(
  {
    message: {
      type: String,
      required: [true, 'Please provide a secret message'],
    },
    phrase: {
      type: String,
      required: [true, 'Please provide a secret phrase'],
      trim: true,
      lowercase: true,
      minlength: [3, 'Secret phrase must be at least 3 characters'],
      maxlength: [60, 'Secret phrase cannot exceed 60 characters'],
      validate: {
        validator: (val) => !/\s/.test(val),
        message: 'Secret phrase cannot contain spaces',
      },
    },
    code: {
      type: String,
      required: true,
    },
    lookupKey: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      index: true,
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    burnAfterReading: {
      type: Boolean,
      default: false,
    },
    burnAfterSeconds: {
      type: Number,
      default: 30,
      min: [5, 'Burn time must be at least 5 seconds'],
      max: [3600, 'Burn time cannot exceed 3600 seconds'],
    },
    views: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Secret', secretSchema);
