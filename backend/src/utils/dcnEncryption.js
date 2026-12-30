/**
 * DCN DEPARTMENT MANAGEMENT SYSTEM
 * Authenticated Encryption at Rest for Sensitive Student PII (Aadhaar & Banking)
 *
 * Algorithm : AES-256-GCM (authenticated encryption with random 12-byte IV & 16-byte tag)
 * Format    : enc:v1:<iv_base64>:<authTag_base64>:<ciphertext_base64>
 * Key source: process.env.DCN_PII_ENCRYPTION_KEY (64-char hex or 44-char base64 -> 32 bytes)
 *
 * SECURITY GUARANTEES:
 *   • NEVER hardcodes a secret key.
 *   • Plaintext Aadhaar / Bank A/c / IFSC are encrypted at rest before storage.
 *   • Masked display previews (`XXXX XXXX 1843`) are stored separately so routine
 *     list/profile reads never need to decrypt.
 */

const crypto = require('crypto');

const ENC_PREFIX = 'enc:v1:';
const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;

const ENCRYPTED_FIELD_MAP = [
  { fe: 'aadhaarNumber', excel: 'Aadhaar Number', previewKey: 'aadhaarMaskedPreview', kind: 'aadhaar' },
  { fe: 'bankAccountNumber', excel: 'Bank A/c No.', previewKey: 'bankAccountMaskedPreview', kind: 'bank' },
  { fe: 'bankBranchIfsc', excel: 'Bank / Branch & IFSC Code', previewKey: 'bankIfscMaskedPreview', kind: 'ifsc' },
];

class EncryptionKeyError extends Error {
  constructor(message) {
    super(message);
    this.name = 'EncryptionKeyError';
    this.code = 'ENCRYPTION_KEY_MISSING';
  }
}

function parseEncryptionKey(rawKey) {
  const s = String(rawKey || '').trim();
  if (!s) {
    throw new EncryptionKeyError(
      'DCN_PII_ENCRYPTION_KEY is not configured. Generate a 32-byte key with: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"'
    );
  }
  let buf;
  if (/^[0-9a-fA-F]{64}$/.test(s)) {
    buf = Buffer.from(s, 'hex');
  } else {
    buf = Buffer.from(s, 'base64');
  }
  if (buf.length !== 32) {
    throw new EncryptionKeyError(`DCN_PII_ENCRYPTION_KEY must decode to exactly 32 bytes (got ${buf.length}).`);
  }
  return buf;
}

function getConfiguredKey() {
  return parseEncryptionKey(process.env.DCN_PII_ENCRYPTION_KEY);
}

function isEncryptedValue(value) {
  return typeof value === 'string' && value.startsWith(ENC_PREFIX);
}

function encryptPiiValue(plaintext, keyBuf) {
  const raw = String(plaintext ?? '').trim();
  if (!raw) return '';
  if (isEncryptedValue(raw)) return raw; // Idempotent: never double-encrypt!
  const key = keyBuf || getConfiguredKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const ct = Buffer.concat([cipher.update(raw, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${ENC_PREFIX}${iv.toString('base64')}:${tag.toString('base64')}:${ct.toString('base64')}`;
}

function decryptPiiValue(payload, keyBuf) {
  const raw = String(payload ?? '').trim();
  if (!raw) return '';
  if (!isEncryptedValue(raw)) return raw;
  const parts = raw.slice(ENC_PREFIX.length).split(':');
  if (parts.length !== 3) {
    throw new Error('Malformed encrypted PII payload.');
  }
  const key = keyBuf || getConfiguredKey();
  const [ivB64, tagB64, ctB64] = parts;
  const iv = Buffer.from(ivB64, 'base64');
  const tag = Buffer.from(tagB64, 'base64');
  const ct = Buffer.from(ctB64, 'base64');
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ct), decipher.final()]).toString('utf8');
}

function buildMaskedPreview(value, kind) {
  const raw = String(value ?? '').trim();
  if (!raw) return '';
  if (isEncryptedValue(raw)) return kind === 'ifsc' ? 'Encrypted (Reveal to view)' : 'XXXX [Encrypted]';
  if (raw.startsWith('[') && raw.endsWith(']')) return raw; // e.g. "[covered by photos...]"
  if (kind === 'aadhaar') {
    const digits = raw.replace(/\D/g, '');
    return digits.length >= 4 ? `XXXX XXXX ${digits.slice(-4)}` : 'XXXX XXXX [masked]';
  }
  if (kind === 'bank') {
    const digits = raw.replace(/\D/g, '');
    return digits.length >= 4 ? `${'X'.repeat(Math.max(4, digits.length - 4))}${digits.slice(-4)}` : 'XXXX [masked]';
  }
  if (kind === 'ifsc') {
    return 'Masked — click Reveal (audited)';
  }
  return '[Restricted]';
}

/**
 * Encrypts sensitive Aadhaar & banking fields on a student record AND inside
 * its immutable `originalValues` snapshot, storing safe non-reversible masked previews.
 */
function encryptSensitiveStudentRecord(record, keyBuf) {
  const key = keyBuf || getConfiguredKey();
  const out = { ...record };
  const orig = out.originalValues ? { ...out.originalValues } : null;

  for (const { fe, excel, previewKey, kind } of ENCRYPTED_FIELD_MAP) {
    const currentVal = out[fe];
    if (currentVal && !isEncryptedValue(currentVal)) {
      out[previewKey] = buildMaskedPreview(currentVal, kind);
      out[fe] = encryptPiiValue(currentVal, key);
    } else if (!currentVal) {
      out[previewKey] = '';
    }

    if (orig && orig[excel] && !isEncryptedValue(orig[excel])) {
      orig[excel] = encryptPiiValue(orig[excel], key);
    }
  }

  if (orig) out.originalValues = orig;
  out.piiEncryptionAlg = ALGORITHM.toUpperCase();
  out.piiKeyVersion = 1;
  return out;
}

module.exports = {
  ENC_PREFIX,
  ALGORITHM,
  ENCRYPTED_FIELD_MAP,
  EncryptionKeyError,
  parseEncryptionKey,
  getConfiguredKey,
  isEncryptedValue,
  encryptPiiValue,
  decryptPiiValue,
  buildMaskedPreview,
  encryptSensitiveStudentRecord,
};
