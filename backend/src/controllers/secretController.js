const crypto = require('crypto');
const Secret = require('../models/Secret');
const { encrypt, decrypt } = require('../utils/encryption');

// ---------------------------------------------------------------------------
// HELPERS
// ---------------------------------------------------------------------------

// Generates a random 5-character hex suffix (e.g. "a9f2c") from 3 random bytes
const generateCode = () => crypto.randomBytes(3).toString('hex').slice(0, 5);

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
    // Example req.body: { lookupKey: 'bluemoon--a9f2c' }
    const { lookupKey } = req.body;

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

    // Decrypt the message from MongoDB.
    // Notice `creator` is NEVER returned so the sender stays 100% anonymous!
    //
    // Example responseData:
    // {
    //   message: 'Meet at 9pm!',
    //   burnAfterReading: false,
    //   burnAfterSeconds: 30,
    //   createdAt: 2026-12-10T10:30:00.000Z
    // }
    const responseData = {
      message: decrypt(secret.message),
      burnAfterReading: secret.burnAfterReading,
      burnAfterSeconds: secret.burnAfterSeconds,
      createdAt: secret.createdAt,
    };

    if (secret.burnAfterReading) {
      await secret.deleteOne(); // Self-destruct immediately after 1st view
    } else {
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
