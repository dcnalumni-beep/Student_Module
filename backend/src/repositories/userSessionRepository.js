/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * User Session Repository (Server-Side Session & Refresh Token Tracking)
 */

const { query } = require('../config/database');

/**
 * Persist a new session record in user_sessions.
 *
 * @param {object} params
 * @param {string} params.sessionId
 * @param {number|string} params.userId
 * @param {string} params.refreshTokenHash
 * @param {string} params.ipAddress
 * @param {string} params.userAgent
 * @param {Date} params.expiresAt
 */
async function createSession({ sessionId, userId, refreshTokenHash, ipAddress, userAgent, expiresAt }) {
  const expiresEpoch = Math.floor(expiresAt.getTime() / 1000);
  const sessionData = JSON.stringify({
    refreshTokenHash,
    ipAddress,
    userAgent: userAgent || 'Unknown',
    isRevoked: false,
    createdAt: new Date().toISOString()
  });

  const sql = `
    INSERT INTO user_sessions (session_id, user_id, expires, data)
    VALUES (?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      expires = VALUES(expires),
      data = VALUES(data);
  `;
  await query(sql, [sessionId, userId, expiresEpoch, sessionData]);
}

/**
 * Retrieve session by sessionId.
 *
 * @param {string} sessionId
 * @returns {Promise<object|null>}
 */
async function findSession(sessionId) {
  const sql = `
    SELECT session_id, user_id, expires, data
    FROM user_sessions
    WHERE session_id = ?
    LIMIT 1;
  `;
  const [rows] = await query(sql, [sessionId]);
  if (!rows[0]) return null;

  const row = rows[0];
  let parsedData = {};
  try {
    parsedData = JSON.parse(row.data);
  } catch {
    parsedData = {};
  }

  const currentEpoch = Math.floor(Date.now() / 1000);
  const isExpired = row.expires < currentEpoch;

  return {
    sessionId: row.session_id,
    userId: row.user_id,
    expires: row.expires,
    isExpired,
    isRevoked: Boolean(parsedData.isRevoked),
    refreshTokenHash: parsedData.refreshTokenHash,
    ipAddress: parsedData.ipAddress,
    userAgent: parsedData.userAgent,
    createdAt: parsedData.createdAt
  };
}

/**
 * Revoke an active session.
 *
 * @param {string} sessionId
 */
async function revokeSession(sessionId) {
  const session = await findSession(sessionId);
  if (!session) return;

  const updatedData = JSON.stringify({
    refreshTokenHash: session.refreshTokenHash,
    ipAddress: session.ipAddress,
    userAgent: session.userAgent,
    isRevoked: true,
    revokedAt: new Date().toISOString(),
    createdAt: session.createdAt
  });

  const sql = `
    UPDATE user_sessions
    SET data = ?
    WHERE session_id = ?;
  `;
  await query(sql, [updatedData, sessionId]);
}

/**
 * Revoke all active sessions for a user (e.g., upon password reset or security incident).
 *
 * @param {number|string} userId
 */
async function revokeAllUserSessions(userId) {
  const [rows] = await query(
    `SELECT session_id, data FROM user_sessions WHERE user_id = ?`,
    [userId]
  );

  for (const row of rows) {
    let d = {};
    try { d = JSON.parse(row.data); } catch {}
    d.isRevoked = true;
    d.revokedAt = new Date().toISOString();
    await query(
      `UPDATE user_sessions SET data = ? WHERE session_id = ?`,
      [JSON.stringify(d), row.session_id]
    );
  }
}

module.exports = {
  createSession,
  findSession,
  revokeSession,
  revokeAllUserSessions
};

