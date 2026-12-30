/**
 * Local interactive password-reset helper (invoked by scripts/reset_admin_password.ps1).
 * Reads TARGET_EMAIL and NEW_PLAIN_PASSWORD strictly from ephemeral env vars.
 * NEVER logs, prints, or stores passwords.
 */
const path = require('path');
const dotenv = require(path.resolve(__dirname, '../backend/node_modules/dotenv'));
const mysql = require(path.resolve(__dirname, '../backend/node_modules/mysql2/promise'));
const { hashPassword } = require(path.resolve(__dirname, '../backend/src/utils/security'));

dotenv.config({ path: path.resolve(__dirname, '../.env'), override: true });

(async () => {
  const email = String(process.env.TARGET_EMAIL || '').trim().toLowerCase();
  const pw = String(process.env.NEW_PLAIN_PASSWORD || '');
  if (!email || !pw) throw new Error('Missing email or password environment input.');

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  try {
    const [rows] = await conn.query('SELECT id, status FROM users WHERE LOWER(email) = ? LIMIT 1;', [email]);
    if (!rows.length) throw new Error(`Account not found: ${email}`);
    const hash = await hashPassword(pw);
    await conn.query(
      "UPDATE users SET password_hash = ?, status = 'ACTIVE', failed_login_attempts = 0, locked_until = NULL WHERE id = ?;",
      [hash, rows[0].id]
    );
    const [sessions] = await conn.query('SELECT session_id, data FROM user_sessions WHERE user_id = ?;', [rows[0].id]);
    for (const s of sessions) {
      let d = {};
      try { d = JSON.parse(s.data || '{}'); } catch {}
      d.isRevoked = true;
      d.revokedAt = new Date().toISOString();
      await conn.query('UPDATE user_sessions SET data = ? WHERE session_id = ?;', [JSON.stringify(d), s.session_id]);
    }
    console.log(`SUCCESS: Password updated, account unlocked, and ${sessions.length} old session(s) revoked for ${email}. You can now sign in.`);
  } finally {
    await conn.end();
  }
})().catch((err) => {
  console.error('RESET_FAILED:', err.message);
  process.exit(1);
});
