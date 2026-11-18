/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * User Data Access Repository
 */

const { query } = require('../config/database');

/**
 * Find user by email with role code and role name.
 *
 * @param {string} email
 * @returns {Promise<object|null>}
 */
async function findByEmail(email) {
  const sql = `
    SELECT 
      u.id,
      u.role_id,
      u.email,
      u.password_hash,
      u.first_name,
      u.last_name,
      u.phone_number,
      u.status,
      u.failed_login_attempts,
      u.locked_until,
      u.last_login_at,
      u.created_at,
      r.code AS role_code,
      r.name AS role_name
    FROM users u
    JOIN roles r ON r.id = u.role_id
    WHERE u.email = ? AND u.deleted_at IS NULL
    LIMIT 1;
  `;
  const [rows] = await query(sql, [email.toLowerCase().trim()]);
  return rows[0] || null;
}

/**
 * Find user by ID with role code and role name.
 *
 * @param {number|string} id
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  const sql = `
    SELECT 
      u.id,
      u.role_id,
      u.email,
      u.first_name,
      u.last_name,
      u.phone_number,
      u.status,
      r.code AS role_code,
      r.name AS role_name
    FROM users u
    JOIN roles r ON r.id = u.role_id
    WHERE u.id = ? AND u.deleted_at IS NULL
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  return rows[0] || null;
}

/**
 * Find user by ID with role and assigned permission codes.
 *
 * @param {number|string} id
 * @returns {Promise<object|null>}
 */
async function findByIdWithPermissions(id) {
  const userSql = `
    SELECT 
      u.id,
      u.role_id,
      u.email,
      u.first_name,
      u.last_name,
      u.phone_number,
      u.status,
      u.failed_login_attempts,
      u.locked_until,
      u.last_login_at,
      u.created_at,
      r.code AS role_code,
      r.name AS role_name
    FROM users u
    JOIN roles r ON r.id = u.role_id
    WHERE u.id = ? AND u.deleted_at IS NULL
    LIMIT 1;
  `;
  const [userRows] = await query(userSql, [id]);
  const user = userRows[0];
  if (!user) return null;

  // Retrieve permissions mapped to this user's role
  const permSql = `
    SELECT p.code
    FROM role_permissions rp
    JOIN permissions p ON p.id = rp.permission_id
    WHERE rp.role_id = ?;
  `;
  const [permRows] = await query(permSql, [user.role_id]);
  user.permissions = permRows.map(p => p.code);

  return user;
}

/**
 * Reset failed attempts and update last login timestamp.
 *
 * @param {number|string} id
 */
async function recordLoginSuccess(id) {
  const sql = `
    UPDATE users
    SET 
      failed_login_attempts = 0,
      locked_until = NULL,
      last_login_at = CURRENT_TIMESTAMP
    WHERE id = ?;
  `;
  await query(sql, [id]);
}

/**
 * Increment failed login attempts and apply lockout if threshold exceeded.
 *
 * @param {number|string} id
 * @param {number} currentAttempts
 * @returns {Promise<{ newAttempts: number, isLocked: boolean, lockedUntil: Date|null }>}
 */
async function recordLoginFailure(id, currentAttempts = 0) {
  const newAttempts = currentAttempts + 1;
  let sql = '';
  let params = [];

  if (newAttempts >= 5) {
    // 5 or more failed attempts -> lock account for 15 minutes
    sql = `
      UPDATE users
      SET 
        failed_login_attempts = ?,
        locked_until = DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 15 MINUTE)
      WHERE id = ?;
    `;
    params = [newAttempts, id];
    await query(sql, params);

    const lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
    return { newAttempts, isLocked: true, lockedUntil };
  } else {
    sql = `
      UPDATE users
      SET failed_login_attempts = ?
      WHERE id = ?;
    `;
    params = [newAttempts, id];
    await query(sql, params);
    return { newAttempts, isLocked: false, lockedUntil: null };
  }
}

/**
 * Update user password hash and optionally transition status.
 *
 * @param {number|string} id
 * @param {string} passwordHash
 * @param {string} [status='ACTIVE']
 */
async function updatePassword(id, passwordHash, status = 'ACTIVE') {
  const sql = `
    UPDATE users
    SET 
      password_hash = ?,
      status = ?,
      failed_login_attempts = 0,
      locked_until = NULL,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?;
  `;
  await query(sql, [passwordHash, status, id]);
}

/**
 * Create a new user account.
 *
 * @param {object} userData
 * @returns {Promise<number>} Inserted user ID.
 */
async function createUser({ roleId, email, passwordHash, firstName, lastName, phoneNumber, status = 'ACTIVE' }) {
  const sql = `
    INSERT INTO users (role_id, email, password_hash, first_name, last_name, phone_number, status)
    VALUES (?, ?, ?, ?, ?, ?, ?);
  `;
  const [result] = await query(sql, [
    roleId,
    email.toLowerCase().trim(),
    passwordHash,
    firstName.trim(),
    lastName.trim(),
    phoneNumber ? phoneNumber.trim() : null,
    status
  ]);
  return result.insertId;
}

module.exports = {
  findById,
  findByEmail,
  findByIdWithPermissions,
  recordLoginSuccess,
  recordLoginFailure,
  updatePassword,
  createUser
};

