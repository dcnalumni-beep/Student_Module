/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Audit Logging Repository
 *
 * Implements immutable audit record creation and administrative audit trail querying.
 */

const { query } = require('../config/database');
const logger = require('../config/logger');

/**
 * Record an immutable audit log entry.
 *
 * @param {object} params
 * @param {number|string|null} [params.userId=null]
 * @param {string} params.action - e.g. 'AUTH_LOGIN_SUCCESS', 'AUTH_LOCKOUT'
 * @param {string} params.entityType - e.g. 'USER', 'SESSION'
 * @param {number|string|null} [params.entityId=null]
 * @param {string} [params.ipAddress='127.0.0.1']
 * @param {string|null} [params.userAgent=null]
 * @param {object|null} [params.details=null] - Non-sensitive context data.
 */
async function recordAudit({
  userId = null,
  action,
  entityType,
  entityId = null,
  ipAddress = '127.0.0.1',
  userAgent = null,
  details = null
}) {
  try {
    const changesJson = details ? JSON.stringify(details) : null;
    const sql = `
      INSERT INTO audit_logs (user_id, action, entity_type, entity_id, ip_address, user_agent, changes)
      VALUES (?, ?, ?, ?, ?, ?, ?);
    `;
    await query(sql, [
      userId,
      action,
      entityType,
      entityId,
      ipAddress || '127.0.0.1',
      userAgent ? userAgent.substring(0, 255) : null,
      changesJson
    ]);
  } catch (err) {
    // Non-blocking logger to ensure audit logging failure never crashes primary business flow
    logger.error('Failed to persist audit log entry:', err);
  }
}

/**
 * Query audit logs with multi-parameter filtering and pagination.
 *
 * @param {object} options
 * @returns {Promise<{items: Array<object>, total: number, page: number, limit: number}>}
 */
async function listAuditLogs({
  userId,
  action,
  entityType,
  entityId,
  startDate,
  endDate,
  page = 1,
  limit = 25
} = {}) {
  const whereClauses = [];
  const params = [];

  if (userId) {
    whereClauses.push('al.user_id = ?');
    params.push(userId);
  }
  if (action) {
    whereClauses.push('al.action LIKE ?');
    params.push(`%${action}%`);
  }
  if (entityType) {
    whereClauses.push('al.entity_type = ?');
    params.push(entityType);
  }
  if (entityId) {
    whereClauses.push('al.entity_id = ?');
    params.push(entityId);
  }
  if (startDate) {
    whereClauses.push('al.created_at >= ?');
    params.push(startDate);
  }
  if (endDate) {
    whereClauses.push('al.created_at <= ?');
    params.push(endDate);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  const countSql = `SELECT COUNT(*) AS total FROM audit_logs al ${whereSql};`;
  const [countRows] = await query(countSql, params);
  const total = countRows[0].total;

  const offset = (Math.max(1, page) - 1) * Math.max(1, limit);
  const dataSql = `
    SELECT 
      al.id,
      al.user_id,
      u.email AS user_email,
      u.first_name,
      u.last_name,
      r.code AS role_code,
      al.action,
      al.entity_type,
      al.entity_id,
      al.ip_address,
      al.user_agent,
      al.changes,
      al.created_at
    FROM audit_logs al
    LEFT JOIN users u ON u.id = al.user_id
    LEFT JOIN roles r ON r.id = u.role_id
    ${whereSql}
    ORDER BY al.id DESC
    LIMIT ? OFFSET ?;
  `;
  const [rows] = await query(dataSql, [...params, Math.max(1, limit), offset]);

  return {
    items: rows,
    total,
    page: Math.max(1, page),
    limit: Math.max(1, limit)
  };
}

/**
 * Retrieve distinct audit actions recorded in the system.
 *
 * @returns {Promise<Array<string>>}
 */
async function getDistinctActions() {
  const sql = `SELECT DISTINCT action FROM audit_logs ORDER BY action ASC;`;
  const [rows] = await query(sql);
  return rows.map((r) => r.action);
}

/**
 * Retrieve aggregate audit statistics for administrative dashboard.
 *
 * @returns {Promise<object>}
 */
async function getAuditStats() {
  const sql = `
    SELECT 
      COUNT(*) AS total_logs,
      COUNT(DISTINCT user_id) AS distinct_actors,
      COUNT(DISTINCT action) AS distinct_actions,
      SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR) THEN 1 ELSE 0 END) AS logs_last_24h
    FROM audit_logs;
  `;
  const [rows] = await query(sql);
  return rows[0];
}

module.exports = {
  recordAudit,
  listAuditLogs,
  getDistinctActions,
  getAuditStats
};
