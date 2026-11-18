/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Notification Repository
 *
 * Direct database access layer for institutional announcements and recipient delivery tracking (`notifications`, `notification_recipients`).
 */

const { query } = require('../config/database');

/**
 * Insert a master notification record.
 *
 * @param {object} data
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<number>} Inserted notification ID.
 */
async function createNotification(data, client = null) {
  const sql = `
    INSERT INTO notifications (
      sender_user_id,
      title,
      message,
      type,
      priority
    ) VALUES (?, ?, ?, ?, ?);
  `;
  const params = [
    data.senderUserId || null,
    data.title,
    data.message,
    data.type,
    data.priority || 'NORMAL'
  ];

  const executor = client ? client.query.bind(client) : query;
  const [result] = await executor(sql, params);
  return result.insertId;
}

/**
 * Bulk insert notification recipients.
 *
 * @param {number|string} notificationId
 * @param {Array<number|string>} recipientUserIds
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<number>} Number of recipients inserted.
 */
async function createRecipients(notificationId, recipientUserIds, client = null) {
  if (!recipientUserIds || recipientUserIds.length === 0) return 0;

  // Deduplicate user IDs
  const uniqueIds = Array.from(new Set(recipientUserIds.map((id) => parseInt(id, 10))));

  const values = [];
  const params = [];
  for (const userId of uniqueIds) {
    values.push('(?, ?)');
    params.push(notificationId, userId);
  }

  const sql = `
    INSERT IGNORE INTO notification_recipients (notification_id, recipient_user_id)
    VALUES ${values.join(', ')};
  `;

  const executor = client ? client.query.bind(client) : query;
  const [result] = await executor(sql, params);
  return result.affectedRows;
}

/**
 * Find master notification by ID with sender details.
 *
 * @param {number|string} id
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<object|null>}
 */
async function findNotificationById(id, client = null) {
  const sql = `
    SELECT 
      n.id,
      n.sender_user_id,
      u.first_name AS sender_first_name,
      u.last_name AS sender_last_name,
      u.email AS sender_email,
      r.code AS sender_role,
      n.title,
      n.message,
      n.type,
      n.priority,
      n.created_at,
      (SELECT COUNT(*) FROM notification_recipients WHERE notification_id = n.id) AS recipient_count,
      (SELECT COALESCE(SUM(CASE WHEN is_read = TRUE THEN 1 ELSE 0 END), 0) FROM notification_recipients WHERE notification_id = n.id) AS read_count
    FROM notifications n
    LEFT JOIN users u ON u.id = n.sender_user_id
    LEFT JOIN roles r ON r.id = u.role_id
    WHERE n.id = ?
    LIMIT 1;
  `;
  const executor = client ? client.query.bind(client) : query;
  const [rows] = await executor(sql, [id]);
  return rows[0] || null;
}

/**
 * List delivered notifications for a specific user.
 *
 * @param {number|string} userId
 * @param {object} options
 * @returns {Promise<{items: Array<object>, total: number, unreadCount: number, page: number, limit: number}>}
 */
async function listUserNotifications(userId, {
  isRead,
  type,
  priority,
  page = 1,
  limit = 20
} = {}) {
  const whereClauses = ['nr.recipient_user_id = ?'];
  const params = [userId];

  if (isRead !== undefined && isRead !== null) {
    whereClauses.push('nr.is_read = ?');
    params.push(isRead ? 1 : 0);
  }
  if (type) {
    whereClauses.push('n.type = ?');
    params.push(type);
  }
  if (priority) {
    whereClauses.push('n.priority = ?');
    params.push(priority);
  }

  const whereSql = `WHERE ${whereClauses.join(' AND ')}`;

  const countSql = `
    SELECT COUNT(*) AS total
    FROM notification_recipients nr
    JOIN notifications n ON n.id = nr.notification_id
    ${whereSql};
  `;
  const [countRows] = await query(countSql, params);
  const total = countRows[0].total;

  // Total unread for user
  const unreadSql = `
    SELECT COUNT(*) AS unread
    FROM notification_recipients
    WHERE recipient_user_id = ? AND is_read = FALSE;
  `;
  const [unreadRows] = await query(unreadSql, [userId]);
  const unreadCount = unreadRows[0].unread;

  const offset = (Math.max(1, page) - 1) * Math.max(1, limit);
  const dataSql = `
    SELECT 
      nr.id AS recipient_record_id,
      n.id AS notification_id,
      n.sender_user_id,
      u.first_name AS sender_first_name,
      u.last_name AS sender_last_name,
      r.code AS sender_role,
      n.title,
      n.message,
      n.type,
      n.priority,
      nr.is_read,
      nr.read_at,
      n.created_at
    FROM notification_recipients nr
    JOIN notifications n ON n.id = nr.notification_id
    LEFT JOIN users u ON u.id = n.sender_user_id
    LEFT JOIN roles r ON r.id = u.role_id
    ${whereSql}
    ORDER BY n.created_at DESC, n.id DESC
    LIMIT ? OFFSET ?;
  `;
  const [rows] = await query(dataSql, [...params, Math.max(1, limit), offset]);

  return {
    items: rows,
    total,
    unreadCount,
    page: Math.max(1, page),
    limit: Math.max(1, limit)
  };
}

/**
 * Count unread notifications for a user.
 *
 * @param {number|string} userId
 * @returns {Promise<number>}
 */
async function countUnreadByUser(userId) {
  const sql = `
    SELECT COUNT(*) AS unread
    FROM notification_recipients
    WHERE recipient_user_id = ? AND is_read = FALSE;
  `;
  const [rows] = await query(sql, [userId]);
  return rows[0].unread;
}

/**
 * Mark an individual notification as read.
 *
 * @param {number|string} notificationId
 * @param {number|string} userId
 * @returns {Promise<boolean>}
 */
async function markAsRead(notificationId, userId) {
  const sql = `
    UPDATE notification_recipients
    SET 
      is_read = TRUE,
      read_at = CURRENT_TIMESTAMP
    WHERE notification_id = ? AND recipient_user_id = ? AND is_read = FALSE;
  `;
  const [result] = await query(sql, [notificationId, userId]);
  return result.affectedRows > 0;
}

/**
 * Mark all notifications for a user as read.
 *
 * @param {number|string} userId
 * @returns {Promise<number>} Count of notifications marked read.
 */
async function markAllAsRead(userId) {
  const sql = `
    UPDATE notification_recipients
    SET 
      is_read = TRUE,
      read_at = CURRENT_TIMESTAMP
    WHERE recipient_user_id = ? AND is_read = FALSE;
  `;
  const [result] = await query(sql, [userId]);
  return result.affectedRows;
}

/**
 * Resolve recipient user IDs dynamically based on broadcast scope.
 *
 * @param {object} scopeConfig
 * @returns {Promise<Array<number>>} Array of user IDs.
 */
async function resolveRecipientUserIds({
  scope,
  targetRoleCode,
  targetDepartmentId,
  targetSectionId,
  userIds
}) {
  switch (scope) {
    case 'GLOBAL': {
      const sql = `SELECT id FROM users WHERE status = 'ACTIVE' AND deleted_at IS NULL;`;
      const [rows] = await query(sql);
      return rows.map((r) => r.id);
    }

    case 'ROLE': {
      if (!targetRoleCode) return [];
      const sql = `
        SELECT u.id 
        FROM users u
        JOIN roles r ON r.id = u.role_id
        WHERE r.code = ? AND u.status = 'ACTIVE' AND u.deleted_at IS NULL;
      `;
      const [rows] = await query(sql, [targetRoleCode]);
      return rows.map((r) => r.id);
    }

    case 'DEPARTMENT': {
      if (!targetDepartmentId) return [];
      const sql = `
        SELECT u.id 
        FROM users u
        JOIN faculty f ON f.user_id = u.id
        JOIN faculty_department_allocations fda ON fda.faculty_id = f.id
        WHERE fda.department_id = ? AND u.status = 'ACTIVE' AND u.deleted_at IS NULL
        UNION
        SELECT u.id 
        FROM users u
        JOIN students s ON s.user_id = u.id
        WHERE s.department_id = ? AND u.status = 'ACTIVE' AND u.deleted_at IS NULL;
      `;
      const [rows] = await query(sql, [targetDepartmentId, targetDepartmentId]);
      return rows.map((r) => r.id);
    }

    case 'SECTION': {
      if (!targetSectionId) return [];
      const sql = `
        SELECT DISTINCT u.id
        FROM users u
        JOIN students s ON s.user_id = u.id
        JOIN student_semester_enrollments sse ON sse.student_id = s.id
        WHERE sse.section_id = ? AND u.status = 'ACTIVE' AND u.deleted_at IS NULL;
      `;
      const [rows] = await query(sql, [targetSectionId]);
      return rows.map((r) => r.id);
    }

    case 'USERS': {
      return Array.isArray(userIds) ? userIds.map((id) => parseInt(id, 10)) : [];
    }

    default:
      return [];
  }
}

module.exports = {
  createNotification,
  createRecipients,
  findNotificationById,
  listUserNotifications,
  countUnreadByUser,
  markAsRead,
  markAllAsRead,
  resolveRecipientUserIds
};
