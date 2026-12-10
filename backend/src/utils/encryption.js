const crypto = require('crypto');

// Two-way symmetric encryption (unlike bcrypt hashing, we MUST decrypt secrets when unlocked)
const ALGORITHM = 'aes-256-gcm';

// Reads the 32-byte (64 hex chars) secret key from .env as a binary Buffer
const getKey = () => {
  const hexKey = process.env.MESSAGE_ENCRYPTION_KEY;
  if (!hexKey || hexKey.length !== 64) {
    throw new Error('MESSAGE_ENCRYPTION_KEY must be a 64-character hex string in .env');
  }
  return Buffer.from(hexKey, 'hex');
};

// Encrypts plain text into "iv:authTag:ciphertext" (all hex-encoded).
// Example input:  "I actually love debugging!"
// Example output: "5ceed929352a349b31c472d4:9f0e2bcf085490a94e0bc54ee11515d2:4e61e5b7..."
const encrypt = (plainText) => {
  // Random 12-byte Initialization Vector ensures identical messages produce different ciphertexts
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, getKey(), iv);

  const encrypted = Buffer.concat([
    cipher.update(plainText, 'utf8'),
    cipher.final(),
  ]);
  // Auth tag detects if anyone tampered with the ciphertext in the database
  const authTag = cipher.getAuthTag();

  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
};

// Reverses encrypt() back into the original readable message
const decrypt = (payload) => {
  const [ivHex, authTagHex, encryptedHex] = payload.split(':');
  if (!ivHex || !authTagHex || !encryptedHex) {
    throw new Error('Invalid encrypted message format');
  }

  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    getKey(),
    Buffer.from(ivHex, 'hex')
  );
  decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedHex, 'hex')),
    decipher.final(),
  ]);

  return decrypted.toString('utf8');
};

module.exports = { encrypt, decrypt };
