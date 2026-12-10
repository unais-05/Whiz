const crypto = require('crypto');
const Secret = require('../models/Secret');
const { encrypt, decrypt } = require('../utils/encryption');

// ---------------------------------------------------------------------------
// HELPERS
// ---------------------------------------------------------------------------

// Generates a random 5-character hex suffix (e.g. "a9f2c") from 3 random bytes
const generateCode = () => crypto.randomBytes(3).toString('hex').slice(0, 5);

// One-way SHA-256 hash of the visitor's deviceId so raw IDs are never stored
const hashDeviceId = (deviceId) =>
  crypto.createHash('sha256').update(deviceId).digest('hex');

// ---------------------------------------------------------------------------
// 1. CREATE SECRET (Protected -> POST /api/secrets)
// ---------------------------------------------------------------------------

const createSecret = async (req, res) => {
  try {
    // Example req.body:
    // {
    //   phrase: 'bluemoon',
    //   message: 'Meet at 9pm!',
    //   burnAfterReading: false,
    //   burnAfterSeconds: 30
    // }
    const {
      message,
      phrase,
      burnAfterReading = false,
      burnAfterSeconds = 30,
    } = req.body;

    if (!message || !phrase) {
      return res.status(400).json({
        status: 'fail',
        message: 'Both message and phrase are required',
      });
    }

    // Secret messages CAN contain spaces; only trim leading/trailing whitespace
    const cleanMessage = message.trim();
    if (!cleanMessage || cleanMessage.length > 2000) {
      return res.status(400).json({
        status: 'fail',
        message: 'Secret message must be between 1 and 2000 characters',
      });
    }

    // Secret phrases CANNOT contain spaces
    const cleanPhrase = phrase.trim().toLowerCase();
    if (/\s/.test(cleanPhrase)) {
      return res.status(400).json({
        status: 'fail',
        message: 'Secret phrase cannot contain spaces',
      });
    }

    const code = generateCode();                    // e.g. "a9f2c"
    const lookupKey = `${cleanPhrase}--${code}`;    // e.g. "bluemoon--a9f2c"
    const encryptedMessage = encrypt(cleanMessage); // e.g. "5cee...:9f0e...:4e61..."

    const secret = await Secret.create({
      message: encryptedMessage,
      phrase: cleanPhrase,
      code,
      lookupKey,
      creator: req.user._id, // Attached by `protect` middleware
      burnAfterReading: Boolean(burnAfterReading),
      burnAfterSeconds: Number(burnAfterSeconds) || 30,
    });

    res.status(201).json({
      status: 'success',
      data: {
        secret: {
          id: secret._id,
          lookupKey: secret.lookupKey,
          phrase: secret.phrase,
          code: secret.code,
          burnAfterReading: secret.burnAfterReading,
          burnAfterSeconds: secret.burnAfterSeconds,
          createdAt: secret.createdAt,
        },
      },
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const message = Object.values(err.errors)
        .map((e) => e.message)
        .join(', ');
      return res.status(400).json({ status: 'fail', message });
    }

    res.status(500).json({
      status: 'error',
      message: 'Could not create secret',
    });
  }
};

// ---------------------------------------------------------------------------
// 2. UNLOCK SECRET (Public -> POST /api/secrets/unlock)
// ---------------------------------------------------------------------------

const unlockSecret = async (req, res) => {
  try {
    // Example req.body: { lookupKey: 'bluemoon--a9f2c', deviceId: 'uuid-from-localStorage' }
    const { lookupKey, deviceId } = req.body;

    if (!lookupKey || typeof lookupKey !== 'string') {
      return res.status(400).json({
        status: 'fail',
        message: 'Please provide a secret key (phrase--code)',
      });
    }

    const normalizedKey = lookupKey.trim().toLowerCase();
    const secret = await Secret.findOne({ lookupKey: normalizedKey });

    if (!secret) {
      return res.status(404).json({
        status: 'fail',
        message: 'No secret found with that code',
      });
    }

    const rawDeviceId =
      (typeof deviceId === 'string' && deviceId.trim()) ||
      req.headers['x-device-id'] ||
      req.ip ||
      'unknown-device';
    const deviceHash = hashDeviceId(String(rawDeviceId));

    // Check if this device has already opened this secret before.
    // Example `existingTimer`:
    // { deviceHash: '9f86d081884c...', expiresAt: 2026-12-10T10:30:30.000Z }
    const existingTimer = secret.viewerTimers.find(
      (entry) => entry.deviceHash === deviceHash
    );

    let effectiveBurnSeconds = secret.burnAfterSeconds;

    if (existingTimer) {
      const remainingSeconds = Math.ceil(
        (existingTimer.expiresAt.getTime() - Date.now()) / 1000
      );

      // Once this device's countdown hits 0, block re-opening it forever
      if (remainingSeconds <= 0) {
        return res.status(410).json({
          status: 'fail',
          message: 'This secret has already turned to ash on your device',
        });
      }

      // If refreshed mid-countdown, only give the remaining seconds
      effectiveBurnSeconds = remainingSeconds;
    }

    // Decrypt the message from MongoDB (never return `creator`!).
    // Example `responseData`:
    // { message: 'Meet at 9pm!', burnAfterReading: false, burnAfterSeconds: 24, createdAt: ... }
    const responseData = {
      message: decrypt(secret.message),
      burnAfterReading: secret.burnAfterReading,
      burnAfterSeconds: effectiveBurnSeconds,
      createdAt: secret.createdAt,
    };

    if (secret.burnAfterReading) {
      await secret.deleteOne(); // Global 1-view self-destruct
    } else if (!existingTimer) {
      // First time this device opens it -> start its server-side countdown
      secret.viewerTimers.push({
        deviceHash,
        expiresAt: new Date(Date.now() + secret.burnAfterSeconds * 1000),
      });
      secret.views += 1;
      await secret.save();
    }

    res.status(200).json({
      status: 'success',
      data: responseData,
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Could not unlock secret',
    });
  }
};

// ---------------------------------------------------------------------------
// 3. GET MY SECRETS (Protected -> GET /api/secrets/my)
// ---------------------------------------------------------------------------

const getMySecrets = async (req, res) => {
  try {
    // Lists only the logged-in user's secrets, newest first (`.sort('-createdAt')`)
    const secrets = await Secret.find({ creator: req.user._id })
      .sort('-createdAt')
      .select('lookupKey phrase code burnAfterReading burnAfterSeconds views createdAt');

    res.status(200).json({
      status: 'success',
      results: secrets.length,
      data: { secrets },
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Could not fetch your secrets',
    });
  }
};

// ---------------------------------------------------------------------------
// 4. DELETE SECRET (Protected + Ownership Check -> DELETE /api/secrets/:id)
// ---------------------------------------------------------------------------

const deleteSecret = async (req, res) => {
  try {
    const secret = await Secret.findById(req.params.id);

    if (!secret) {
      return res.status(404).json({
        status: 'fail',
        message: 'Secret not found',
      });
    }

    // Ownership check: convert MongoDB ObjectIds to strings before comparing with `!==`
    // (Comparing two ObjectId objects directly checks memory reference, not value!)
    if (secret.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        status: 'fail',
        message: 'You do not have permission to delete this secret',
      });
    }

    await secret.deleteOne();

    res.status(200).json({
      status: 'success',
      message: 'Secret deleted',
    });
  } catch (err) {
    // CastError occurs if someone passes a malformed ID (e.g. /api/secrets/123)
    if (err.name === 'CastError') {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid secret ID',
      });
    }

    res.status(500).json({
      status: 'error',
      message: 'Could not delete secret',
    });
  }
};

module.exports = { createSecret, unlockSecret, getMySecrets, deleteSecret };
