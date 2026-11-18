/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Fee Payment Repository
 *
 * Direct database access layer for transactional fee payments, refunds, and reversals (`fee_payments`).
 */

const { query } = require('../config/database');

/**
 * Insert a new fee payment, refund, or reversal record.
 *
 * @param {object} data
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<number>} Inserted ID.
 */
async function create(data, client = null) {
  const sql = `
    INSERT INTO fee_payments (
      student_fee_due_id,
      parent_payment_id,
      idempotency_key,
      request_fingerprint,
      receipt_number,
      transaction_type,
      amount,
      payment_date,
      payment_mode,
      transaction_reference,
      received_by_user_id,
      status,
      remarks
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
  `;
  const params = [
    data.studentFeeDueId,
    data.parentPaymentId || null,
    data.idempotencyKey || null,
    data.requestFingerprint || null,
    data.receiptNumber,
    data.transactionType || 'PAYMENT',
    data.amount,
    data.paymentDate || new Date(),
    data.paymentMode,
    data.transactionReference || null,
    data.receivedByUserId,
    data.status || 'SUCCESS',
    data.remarks || null
  ];

  const executor = client ? client.query.bind(client) : query;
  const [result] = await executor(sql, params);
  return result.insertId;
}

/**
 * Retrieve fee payment record by primary key ID.
 *
 * @param {number|string} id
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<object|null>}
 */
async function findById(id, client = null) {
  const sql = `
    SELECT 
      fp.id,
      fp.student_fee_due_id,
      sfd.student_id,
      s.registration_number,
      u_student.first_name AS student_first_name,
      u_student.last_name AS student_last_name,
      u_student.email AS student_email,
      c.code AS course_code,
      ay.code AS academic_year_code,
      fp.parent_payment_id,
      fp.idempotency_key,
      fp.receipt_number,
      fp.transaction_type,
      fp.amount,
      fp.payment_date,
      fp.payment_mode,
      fp.transaction_reference,
      fp.received_by_user_id,
      u_staff.first_name AS cashier_first_name,
      u_staff.last_name AS cashier_last_name,
      fp.status,
      fp.remarks,
      fp.created_at
    FROM fee_payments fp
    JOIN student_fee_dues sfd ON sfd.id = fp.student_fee_due_id
    JOIN students s ON s.id = sfd.student_id
    JOIN users u_student ON u_student.id = s.user_id
    JOIN fee_structures fs ON fs.id = sfd.fee_structure_id
    JOIN courses c ON c.id = fs.course_id
    JOIN academic_years ay ON ay.id = sfd.academic_year_id
    JOIN users u_staff ON u_staff.id = fp.received_by_user_id
    WHERE fp.id = ?
    LIMIT 1;
  `;
  const executor = client ? client.query.bind(client) : query;
  const [rows] = await executor(sql, [id]);
  return rows[0] || null;
}

/**
 * Find fee payment by unique idempotency key.
 *
 * @param {string} key
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<object|null>}
 */
async function findByIdempotencyKey(key, client = null) {
  const sql = `
    SELECT 
      fp.id,
      fp.student_fee_due_id,
      fp.parent_payment_id,
      fp.receipt_number,
      fp.transaction_type,
      fp.amount,
      fp.payment_date,
      fp.payment_mode,
      fp.transaction_reference,
      fp.received_by_user_id,
      fp.status,
      fp.remarks,
      fp.created_at
    FROM fee_payments fp
    WHERE fp.idempotency_key = ?
    LIMIT 1;
  `;
  const executor = client ? client.query.bind(client) : query;
  const [rows] = await executor(sql, [key]);
  return rows[0] || null;
}

/**
 * Find fee payment by unique receipt number.
 *
 * @param {string} receiptNumber
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<object|null>}
 */
async function findByReceiptNumber(receiptNumber, client = null) {
  const sql = `
    SELECT 
      fp.id,
      fp.student_fee_due_id,
      fp.parent_payment_id,
      fp.receipt_number,
      fp.transaction_type,
      fp.amount,
      fp.payment_date,
      fp.payment_mode,
      fp.transaction_reference,
      fp.received_by_user_id,
      fp.status,
      fp.remarks,
      fp.created_at
    FROM fee_payments fp
    WHERE fp.receipt_number = ?
    LIMIT 1;
  `;
  const executor = client ? client.query.bind(client) : query;
  const [rows] = await executor(sql, [receiptNumber]);
  return rows[0] || null;
}

/**
 * List all payments, refunds, and reversals for a specific fee due.
 *
 * @param {number|string} studentFeeDueId
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<Array<object>>}
 */
async function listByDueId(studentFeeDueId, client = null) {
  const sql = `
    SELECT 
      fp.id,
      fp.student_fee_due_id,
      fp.parent_payment_id,
      fp.receipt_number,
      fp.transaction_type,
      fp.amount,
      fp.payment_date,
      fp.payment_mode,
      fp.transaction_reference,
      fp.received_by_user_id,
      u.first_name AS cashier_first_name,
      u.last_name AS cashier_last_name,
      fp.status,
      fp.remarks,
      fp.created_at
    FROM fee_payments fp
    JOIN users u ON u.id = fp.received_by_user_id
    WHERE fp.student_fee_due_id = ?
    ORDER BY fp.payment_date ASC, fp.id ASC;
  `;
  const executor = client ? client.query.bind(client) : query;
  const [rows] = await executor(sql, [studentFeeDueId]);
  return rows;
}

/**
 * Calculate the total refunded amount for a parent payment.
 *
 * @param {number|string} parentPaymentId
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<string>} Total refunded sum as decimal string.
 */
async function getRefundedTotal(parentPaymentId, client = null) {
  const sql = `
    SELECT COALESCE(SUM(amount), 0.00) AS total_refunded
    FROM fee_payments
    WHERE parent_payment_id = ?
      AND transaction_type = 'REFUND'
      AND status = 'SUCCESS';
  `;
  const executor = client ? client.query.bind(client) : query;
  const [rows] = await executor(sql, [parentPaymentId]);
  return rows[0].total_refunded.toString();
}

/**
 * Check if a parent payment has already been reversed.
 *
 * @param {number|string} parentPaymentId
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<boolean>}
 */
async function hasActiveReversal(parentPaymentId, client = null) {
  const sql = `
    SELECT COUNT(*) AS count
    FROM fee_payments
    WHERE parent_payment_id = ?
      AND transaction_type = 'REVERSAL'
      AND status = 'SUCCESS';
  `;
  const executor = client ? client.query.bind(client) : query;
  const [rows] = await executor(sql, [parentPaymentId]);
  return rows[0].count > 0;
}

/**
 * Update payment record status.
 *
 * @param {number|string} id
 * @param {string} status
 * @param {string|null} remarks
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<boolean>}
 */
async function updateStatus(id, status, remarks = null, client = null) {
  let sql = `UPDATE fee_payments SET status = ?`;
  const params = [status];
  if (remarks) {
    sql += `, remarks = ?`;
    params.push(remarks);
  }
  sql += ` WHERE id = ?;`;
  params.push(id);

  const executor = client ? client.query.bind(client) : query;
  const [result] = await executor(sql, params);
  return result.affectedRows > 0;
}

/**
 * Filterable list of all fee payment transactions.
 *
 * @param {object} options
 * @returns {Promise<{items: Array<object>, total: number, page: number, limit: number}>}
 */
async function list({
  paymentMode,
  transactionType,
  status,
  startDate,
  endDate,
  page = 1,
  limit = 20
} = {}) {
  const whereClauses = [];
  const params = [];

  if (paymentMode) {
    whereClauses.push('fp.payment_mode = ?');
    params.push(paymentMode);
  }
  if (transactionType) {
    whereClauses.push('fp.transaction_type = ?');
    params.push(transactionType);
  }
  if (status) {
    whereClauses.push('fp.status = ?');
    params.push(status);
  }
  if (startDate) {
    whereClauses.push('fp.payment_date >= ?');
    params.push(startDate);
  }
  if (endDate) {
    whereClauses.push('fp.payment_date <= ?');
    params.push(endDate);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  const countSql = `SELECT COUNT(*) AS total FROM fee_payments fp ${whereSql};`;
  const [countRows] = await query(countSql, params);
  const total = countRows[0].total;

  const offset = (Math.max(1, page) - 1) * Math.max(1, limit);
  const dataSql = `
    SELECT 
      fp.id,
      fp.student_fee_due_id,
      sfd.student_id,
      s.registration_number,
      u.first_name AS student_first_name,
      u.last_name AS student_last_name,
      fp.receipt_number,
      fp.transaction_type,
      fp.amount,
      fp.payment_date,
      fp.payment_mode,
      fp.transaction_reference,
      fp.received_by_user_id,
      fp.status,
      fp.created_at
    FROM fee_payments fp
    JOIN student_fee_dues sfd ON sfd.id = fp.student_fee_due_id
    JOIN students s ON s.id = sfd.student_id
    JOIN users u ON u.id = s.user_id
    ${whereSql}
    ORDER BY fp.payment_date DESC, fp.id DESC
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

module.exports = {
  create,
  findById,
  findByIdempotencyKey,
  findByReceiptNumber,
  listByDueId,
  getRefundedTotal,
  hasActiveReversal,
  updateStatus,
  list
};

