/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Library Transaction Repository
 *
 * Direct database access layer for book loans and circulation (`library_transactions`).
 */

const { query } = require('../config/database');

/**
 * Insert a new book checkout / loan transaction.
 *
 * @param {object} data
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<number>} Inserted transaction ID.
 */
async function create(data, client = null) {
  const sql = `
    INSERT INTO library_transactions (
      book_id,
      user_id,
      issued_date,
      due_date,
      fine_amount,
      status
    ) VALUES (?, ?, ?, ?, ?, ?);
  `;
  const params = [
    data.bookId,
    data.userId,
    data.issuedDate || new Date(),
    data.dueDate,
    data.fineAmount || 0.00,
    data.status || 'ISSUED'
  ];

  const executor = client ? client.query.bind(client) : query;
  const [result] = await executor(sql, params);
  return result.insertId;
}

/**
 * Retrieve transaction by primary key ID.
 *
 * @param {number|string} id
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<object|null>}
 */
async function findById(id, client = null) {
  const sql = `
    SELECT 
      lt.id,
      lt.book_id,
      b.isbn,
      b.title AS book_title,
      b.author AS book_author,
      b.rack_location,
      lt.user_id,
      u.first_name,
      u.last_name,
      u.email,
      r.code AS role_code,
      s.registration_number AS student_reg_no,
      f.employee_id AS faculty_emp_id,
      lt.issued_date,
      lt.due_date,
      lt.returned_date,
      lt.fine_amount,
      lt.status,
      lt.created_at
    FROM library_transactions lt
    JOIN library_books b ON b.id = lt.book_id
    JOIN users u ON u.id = lt.user_id
    JOIN roles r ON r.id = u.role_id
    LEFT JOIN students s ON s.user_id = u.id
    LEFT JOIN faculty f ON f.user_id = u.id
    WHERE lt.id = ?
    LIMIT 1;
  `;
  const executor = client ? client.query.bind(client) : query;
  const [rows] = await executor(sql, [id]);
  return rows[0] || null;
}

/**
 * Count active (unreturned) loans for a specific user.
 *
 * @param {number|string} userId
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<number>}
 */
async function countActiveLoansByUser(userId, client = null) {
  const sql = `
    SELECT COUNT(*) AS count
    FROM library_transactions
    WHERE user_id = ? AND status IN ('ISSUED', 'OVERDUE');
  `;
  const executor = client ? client.query.bind(client) : query;
  const [rows] = await executor(sql, [userId]);
  return rows[0].count;
}

/**
 * Check if a user currently has an active copy of the same book checked out.
 *
 * @param {number|string} bookId
 * @param {number|string} userId
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<boolean>}
 */
async function hasActiveLoan(bookId, userId, client = null) {
  const sql = `
    SELECT id
    FROM library_transactions
    WHERE book_id = ? AND user_id = ? AND status IN ('ISSUED', 'OVERDUE')
    LIMIT 1;
  `;
  const executor = client ? client.query.bind(client) : query;
  const [rows] = await executor(sql, [bookId, userId]);
  return rows.length > 0;
}

/**
 * Record a book return and assess any overdue fine.
 *
 * @param {number|string} id
 * @param {object} data
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<boolean>}
 */
async function recordReturn(id, data, client = null) {
  const sql = `
    UPDATE library_transactions
    SET 
      returned_date = ?,
      fine_amount = ?,
      status = ?
    WHERE id = ?;
  `;
  const params = [
    data.returnedDate || new Date(),
    data.fineAmount || 0.00,
    data.status || 'RETURNED',
    id
  ];

  const executor = client ? client.query.bind(client) : query;
  const [result] = await executor(sql, params);
  return result.affectedRows > 0;
}

/**
 * List active loans with due date urgency metrics.
 *
 * @param {object} options
 * @returns {Promise<{items: Array<object>, total: number, page: number, limit: number}>}
 */
async function listActiveLoans({
  overdueOnly = false,
  page = 1,
  limit = 20
} = {}) {
  const whereClauses = ["lt.status IN ('ISSUED', 'OVERDUE')"];
  const params = [];

  if (overdueOnly) {
    whereClauses.push('(lt.status = "OVERDUE" OR lt.due_date < CURDATE())');
  }

  const whereSql = `WHERE ${whereClauses.join(' AND ')}`;

  const countSql = `SELECT COUNT(*) AS total FROM library_transactions lt ${whereSql};`;
  const [countRows] = await query(countSql, params);
  const total = countRows[0].total;

  const offset = (Math.max(1, page) - 1) * Math.max(1, limit);
  const dataSql = `
    SELECT 
      lt.id,
      lt.book_id,
      b.isbn,
      b.title AS book_title,
      b.author AS book_author,
      lt.user_id,
      u.first_name,
      u.last_name,
      u.email,
      r.code AS role_code,
      s.registration_number AS student_reg_no,
      f.employee_id AS faculty_emp_id,
      lt.issued_date,
      lt.due_date,
      DATEDIFF(CURDATE(), lt.due_date) AS days_overdue,
      lt.status,
      lt.created_at
    FROM library_transactions lt
    JOIN library_books b ON b.id = lt.book_id
    JOIN users u ON u.id = lt.user_id
    JOIN roles r ON r.id = u.role_id
    LEFT JOIN students s ON s.user_id = u.id
    LEFT JOIN faculty f ON f.user_id = u.id
    ${whereSql}
    ORDER BY days_overdue DESC, lt.due_date ASC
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
 * List all circulation history for a specific user.
 *
 * @param {number|string} userId
 * @returns {Promise<Array<object>>}
 */
async function listUserLoans(userId) {
  const sql = `
    SELECT 
      lt.id,
      lt.book_id,
      b.isbn,
      b.title AS book_title,
      b.author AS book_author,
      b.rack_location,
      lt.issued_date,
      lt.due_date,
      lt.returned_date,
      lt.fine_amount,
      lt.status,
      lt.created_at
    FROM library_transactions lt
    JOIN library_books b ON b.id = lt.book_id
    WHERE lt.user_id = ?
    ORDER BY lt.id DESC;
  `;
  const [rows] = await query(sql, [userId]);
  return rows;
}

module.exports = {
  create,
  findById,
  countActiveLoansByUser,
  hasActiveLoan,
  recordReturn,
  listActiveLoans,
  listUserLoans
};

