/**
 * Portable Post-Launch Health & Integrity Probe (Strictly READ-ONLY!)
 * Checks MySQL tables, genuine student counts, encryption key health (count only),
 * private photo vault count, SPA serving, and auth enforcement.
 * NEVER prints secrets, passwords, keys, or student PII!
 */
const fs = require('fs');
const path = require('path');

const repoRoot = path.resolve(__dirname, '..');
const dotenv = require(path.join(repoRoot, 'backend/node_modules/dotenv'));
const mysql = require(path.join(repoRoot, 'backend/node_modules/mysql2/promise'));
const { isEncryptedValue, decryptPiiValue, getConfiguredKey } = require(path.join(repoRoot, 'backend/src/utils/dcnEncryption'));

dotenv.config({ path: path.join(repoRoot, '.env'), override: true });

const port = Number(process.env.APP_PORT || 3000);
const base = `http://127.0.0.1:${port}`;
const photoDir = path.join(repoRoot, 'backend/private_storage/student_photos');

let failures = 0;
function ok(label, detail) { console.log(`[PASS] ${label}: ${detail}`); }
function fail(label, detail) { failures++; console.log(`[FAIL] ${label}: ${detail}`); }

(async () => {
  // 1. Private Photos
  if (fs.existsSync(photoDir)) {
    const cnt = fs.readdirSync(photoDir).length;
    ok('Private Photo Vault', `${cnt} file(s) present (outside frontend/public)`);
  } else {
    fail('Private Photo Vault', `Missing ${photoDir}`);
  }
  if (fs.existsSync(path.join(repoRoot, 'frontend/public/student_photos'))) {
    fail('Public Photo Leak Check', 'REMOVE frontend/public/student_photos immediately!');
  } else {
    ok('Public Photo Leak Check', 'Clean (no public student photos)');
  }

  // 2. MySQL Readiness + Encryption Key Health (Zero PII printed!)
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });
  try {
    const [[tbl]] = await conn.query('SELECT COUNT(*) AS cnt FROM information_schema.tables WHERE table_schema = ?;', [process.env.DB_NAME]);
    const [[cg]] = await conn.query('SELECT COUNT(*) AS cnt FROM dcn_class_groups;');
    const [[lb]] = await conn.query('SELECT COUNT(*) AS cnt FROM dcn_labs;');
    const [[st]] = await conn.query('SELECT COUNT(*) AS cnt FROM dcn_students WHERE deleted_at IS NULL;');
    ok('MySQL Database', `${tbl.cnt} tables | ${cg.cnt} class groups | ${lb.cnt} labs | ${st.cnt} active students`);

    const key = getConfiguredKey();
    const [encRows] = await conn.query('SELECT aadhaar_number, bank_account_number, bank_branch_ifsc FROM dcn_students WHERE deleted_at IS NULL;');
    let encOk = 0; let encFail = 0;
    for (const r of encRows) {
      for (const v of [r.aadhaar_number, r.bank_account_number, r.bank_branch_ifsc]) {
        if (!v || !isEncryptedValue(v)) continue;
        try { if (decryptPiiValue(v, key)) encOk++; else encFail++; } catch { encFail++; }
      }
    }
    if (encFail === 0) ok('AES-256-GCM Encryption Key', `${encOk}/${encOk} ciphertexts verified readable`);
    else fail('AES-256-GCM Encryption Key', `${encFail} decryption failure(s) — verify DCN_PII_ENCRYPTION_KEY matches original!`);
  } finally {
    await conn.end();
  }

  // 3. HTTP Server Probes
  try {
    const h = await fetch(`${base}/api/v1/health`);
    if (h.status === 200) ok('API Health', `${base}/api/v1/health -> HTTP 200`);
    else fail('API Health', `Unexpected HTTP ${h.status}`);

    const spa = await fetch(`${base}/`);
    const html = await spa.text();
    if (spa.status === 200 && html.includes('<div id="root">')) ok('Single-Port SPA', 'React portal served at /');
    else fail('Single-Port SPA', `HTTP ${spa.status} (check frontend/dist)`);

    const unauth = await fetch(`${base}/api/v1/dcn/students`);
    if (unauth.status === 401) ok('Auth Enforcement', 'Unauthenticated /api/v1/dcn/students -> 401');
    else fail('Auth Enforcement', `Expected 401, got ${unauth.status}`);

    const leg = await fetch(`${base}/api/v1/students`);
    if (leg.status === 403) ok('Legacy ERP Disabled', '/api/v1/students -> 403');
    else fail('Legacy ERP Disabled', `Expected 403, got ${leg.status}`);
  } catch (err) {
    fail('HTTP Server Reachable', `${err.message} (is start_server.ps1 running?)`);
  }

  console.log('');
  console.log(failures === 0 ? 'OVERALL: ALL CHECKS PASSED — SERVER READY!' : `OVERALL: ${failures} CHECK(S) FAILED`);
  process.exit(failures === 0 ? 0 : 1);
})().catch((err) => {
  console.error('HEALTH_CHECK_ERROR:', err.message);
  process.exit(1);
});
