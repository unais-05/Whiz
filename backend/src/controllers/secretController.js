const crypto = require('crypto');
const Secret = require('../models/Secret');
const { encrypt, decrypt } = require('../utils/encryption');

const generateCode = () => crypto.randomBytes(3).toString('hex').slice(0, 5);

const createSecret = async (req, res) => {
  try {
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

    const cleanMessage = message.trim();
    if (!cleanMessage || cleanMessage.length > 2000) {
      return res.status(400).json({
        status: 'fail',
        message: 'Secret message must be between 1 and 2000 characters',
      });
    }

    const cleanPhrase = phrase.trim().toLowerCase();
    if (/\s/.test(cleanPhrase)) {
      return res.status(400).json({
        status: 'fail',
        message: 'Secret phrase cannot contain spaces',
      });
    }

    const code = generateCode();
    const lookupKey = `${cleanPhrase}--${code}`;
    const encryptedMessage = encrypt(cleanMessage);

    const secret = await Secret.create({
      message: encryptedMessage,
      phrase: cleanPhrase,
      code,
      lookupKey,
      creator: req.user._id,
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

const unlockSecret = async (req, res) => {
  try {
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

    const responseData = {
      message: decrypt(secret.message),
      burnAfterReading: secret.burnAfterReading,
      burnAfterSeconds: secret.burnAfterSeconds,
      createdAt: secret.createdAt,
    };

    if (secret.burnAfterReading) {
      await secret.deleteOne();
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

const getMySecrets = async (req, res) => {
  try {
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

const deleteSecret = async (req, res) => {
  try {
    const secret = await Secret.findById(req.params.id);

    if (!secret) {
      return res.status(404).json({
        status: 'fail',
        message: 'Secret not found',
      });
    }

    // Ensure only the creator can delete their own secret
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
