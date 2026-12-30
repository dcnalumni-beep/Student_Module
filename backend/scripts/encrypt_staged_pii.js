/**
 * Encrypts Aadhaar & banking fields AT REST inside the git-ignored staged Excel JSON
 * (`backend/private_storage/staging/staged_dcn_year3_import.json`) using AES-256-GCM.
 *
 * Usage:
 *   # With env key (recommended for production):
 *   DCN_PII_ENCRYPTION_KEY=<64-hex> node backend/scripts/encrypt_staged_pii.js
 *
 *   # Local dev helper (creates git-ignored key file in private_storage/.pii_dev_key):
 *   node backend/scripts/encrypt_staged_pii.js --init-local-key
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const {
  parseEncryptionKey,
  encryptSensitiveStudentRecord,
  isEncryptedValue,
  ENCRYPTED_FIELD_MAP,
} = require('../src/utils/dcnEncryption');

const PRIVATE_ROOT = path.resolve(__dirname, '../private_storage');
const STAGING_FILE = path.join(PRIVATE_ROOT, 'staging', 'staged_dcn_year3_import.json');
const LOCAL_KEY_FILE = path.join(PRIVATE_ROOT, '.pii_dev_key');

function loadKey() {
  if (process.env.DCN_PII_ENCRYPTION_KEY) {
    return { key: parseEncryptionKey(process.env.DCN_PII_ENCRYPTION_KEY), source: 'env' };
  }
  if (fs.existsSync(LOCAL_KEY_FILE)) {
    const hex = fs.readFileSync(LOCAL_KEY_FILE, 'utf8').trim();
    return { key: parseEncryptionKey(hex), source: 'private_storage/.pii_dev_key' };
  }
  if (process.argv.includes('--init-local-key')) {
    const generated = crypto.randomBytes(32).toString('hex');
    fs.mkdirSync(PRIVATE_ROOT, { recursive: true });
    fs.writeFileSync(LOCAL_KEY_FILE, generated, { encoding: 'utf8', mode: 0o600 });
    return { key: parseEncryptionKey(generated), source: 'newly-initialized private_storage/.pii_dev_key' };
  }
  throw new Error(
    'Missing DCN_PII_ENCRYPTION_KEY env var. Pass --init-local-key to create a git-ignored local dev key inside backend/private_storage/.pii_dev_key.'
  );
}

function main() {
  if (!fs.existsSync(STAGING_FILE)) {
    throw new Error(`Staging file not found: ${STAGING_FILE}`);
  }
  const { key, source } = loadKey();
  const payload = JSON.parse(fs.readFileSync(STAGING_FILE, 'utf8'));

  let encryptedCount = 0;
  let alreadyEncryptedCount = 0;

  payload.records = (payload.records || []).map((rec) => {
    for (const { fe } of ENCRYPTED_FIELD_MAP) {
      if (rec[fe] && isEncryptedValue(rec[fe])) alreadyEncryptedCount++;
      else if (rec[fe]) encryptedCount++;
    }
    return encryptSensitiveStudentRecord(rec, key);
  });

  payload.piiAtRestEncryption = {
    algorithm: 'AES-256-GCM',
    keyVersion: 1,
    encryptedFields: ENCRYPTED_FIELD_MAP.map((m) => m.fe),
    encryptedAt: new Date().toISOString(),
  };

  fs.writeFileSync(STAGING_FILE, JSON.stringify(payload, null, 2), 'utf8');
  console.log(`ENCRYPTED AT REST OK (key source: ${source})`);
  console.log(`  Newly encrypted field values: ${encryptedCount}`);
  console.log(`  Already encrypted (idempotent): ${alreadyEncryptedCount}`);
  console.log(`  Total records secured: ${payload.records.length}`);
}

main();
