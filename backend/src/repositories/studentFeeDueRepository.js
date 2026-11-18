/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Student Fee Due Repository
 *
 * Direct database access layer for student fee assessments (`student_fee_dues`).
 */

const { query } = require('../config/database');

/**
 * Insert a new student fee due record.
 *
 * @param {object} data
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<number>} Inserted ID.
 */
async function create(data, client = null) {
  const sql = `
    INSERT INTO student_fee_dues (
      student_id,
      fee_structure_id,
      academic_year_id,
      semester_id,
      gross_amount,
      concession_amount,
      concession_reason,
      net_payable,
      paid_amount,
      balance_amount,
      due_date,
      status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
  `;
  const params = [
    data.studentId,
    data.feeStructureId,
    data.academicYearId,
    data.semesterId || null,
    data.grossAmount,
    data.concessionAmount || 0,
    data.concessionReason || null,
    data.netPayable,
    data.paidAmount || 0,
    data.balanceAmount,
    data.dueDate,
    data.status || 'UNPAID'
  ];

  const executor = client ? client.query.bind(client) : query;
  const [result] = await executor(sql, params);
  return result.insertId;
}

/**
 * Find fee due by ID with enriched student and fee structure metadata.
 *
 * @param {number|string} id
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<object|null>}
 */
async function findById(id, client = null) {
  const sql = `
    SELECT 
      sfd.id,
      sfd.student_id,
      s.registration_number,
      u.first_name,
      u.last_name,
      u.email,
      sfd.fee_structure_id,
      fs.fee_period_type,
      fs.quota_category,
      fs.course_id,
      c.code AS course_code,
      c.name AS course_name,
      sfd.academic_year_id,
      ay.code AS academic_year_code,
      sfd.semester_id,
      sem.semester_number,
      sfd.gross_amount,
      sfd.concession_amount,
      sfd.concession_reason,
      sfd.net_payable,
      sfd.paid_amount,
      sfd.balance_amount,
      sfd.due_date,
      sfd.status,
      sfd.created_at,
      sfd.updated_at
    FROM student_fee_dues sfd
    JOIN students s ON s.id = sfd.student_id
    JOIN users u ON u.id = s.user_id
    JOIN fee_structures fs ON fs.id = sfd.fee_structure_id
    JOIN courses c ON c.id = fs.course_id
    JOIN academic_years ay ON ay.id = sfd.academic_year_id
    LEFT JOIN semesters sem ON sem.id = sfd.semester_id
    WHERE sfd.id = ?
    LIMIT 1;
  `;
  const executor = client ? client.query.bind(client) : query;
  const [rows] = await executor(sql, [id]);
  return rows[0] || null;
}

/**
 * Check if a student already has a fee due assessed for a specific academic term and structure.
 *
 * @param {number|string} studentId
 * @param {number|string} academicYearId
 * @param {number|string|null} semesterId
 * @param {number|string} feeStructureId
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<object|null>}
 */
async function findByStudentAndTerm(studentId, academicYearId, semesterId, feeStructureId, client = null) {
  let sql = `
    SELECT id, gross_amount, net_payable, balance_amount, status
    FROM student_fee_dues
    WHERE student_id = ?
      AND academic_year_id = ?
      AND fee_structure_id = ?
  `;
  const params = [studentId, academicYearId, feeStructureId];

  if (semesterId) {
    sql += ` AND semester_id = ?`;
    params.push(semesterId);
  } else {
    sql += ` AND semester_id IS NULL`;
  }
  sql += ` LIMIT 1;`;

  const executor = client ? client.query.bind(client) : query;
  const [rows] = await executor(sql, params);
  return rows[0] || null;
}

/**
 * List all fee dues for a specific student.
 *
 * @param {number|string} studentId
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<Array<object>>}
 */
async function listByStudent(studentId, client = null) {
  const sql = `
    SELECT 
      sfd.id,
      sfd.fee_structure_id,
      fs.fee_period_type,
      fs.quota_category,
      c.code AS course_code,
      c.name AS course_name,
      sfd.academic_year_id,
      ay.code AS academic_year_code,
      sfd.semester_id,
      sem.semester_number,
      sfd.gross_amount,
      sfd.concession_amount,
      sfd.concession_reason,
      sfd.net_payable,
      sfd.paid_amount,
      sfd.balance_amount,
      sfd.due_date,
      sfd.status,
      sfd.created_at,
      sfd.updated_at
    FROM student_fee_dues sfd
    JOIN fee_structures fs ON fs.id = sfd.fee_structure_id
    JOIN courses c ON c.id = fs.course_id
    JOIN academic_years ay ON ay.id = sfd.academic_year_id
    LEFT JOIN semesters sem ON sem.id = sfd.semester_id
    WHERE sfd.student_id = ?
    ORDER BY sfd.due_date DESC;
  `;
  const executor = client ? client.query.bind(client) : query;
  const [rows] = await executor(sql, [studentId]);
  return rows;
}

/**
 * Filterable list of student fee dues.
 *
 * @param {object} filter
 * @returns {Promise<{items: Array<object>, total: number, page: number, limit: number}>}
 */
async function list({
  studentId,
  academicYearId,
  semesterId,
  status,
  page = 1,
  limit = 20
} = {}) {
  const whereClauses = [];
  const params = [];

  if (studentId) {
    whereClauses.push('sfd.student_id = ?');
    params.push(studentId);
  }
  if (academicYearId) {
    whereClauses.push('sfd.academic_year_id = ?');
    params.push(academicYearId);
  }
  if (semesterId) {
    whereClauses.push('sfd.semester_id = ?');
    params.push(semesterId);
  }
  if (status) {
    whereClauses.push('sfd.status = ?');
    params.push(status);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  const countSql = `SELECT COUNT(*) AS total FROM student_fee_dues sfd ${whereSql};`;
  const [countRows] = await query(countSql, params);
  const total = countRows[0].total;

  const offset = (Math.max(1, page) - 1) * Math.max(1, limit);
  const dataSql = `
    SELECT 
      sfd.id,
      sfd.student_id,
      s.registration_number,
      u.first_name,
      u.last_name,
      sfd.fee_structure_id,
      fs.fee_period_type,
      c.code AS course_code,
      sfd.academic_year_id,
      ay.code AS academic_year_code,
      sfd.semester_id,
      sem.semester_number,
      sfd.gross_amount,
      sfd.concession_amount,
      sfd.concession_reason,
      sfd.net_payable,
      sfd.paid_amount,
      sfd.balance_amount,
      sfd.due_date,
      sfd.status,
      sfd.created_at
    FROM student_fee_dues sfd
    JOIN students s ON s.id = sfd.student_id
    JOIN users u ON u.id = s.user_id
    JOIN fee_structures fs ON fs.id = sfd.fee_structure_id
    JOIN courses c ON c.id = fs.course_id
    JOIN academic_years ay ON ay.id = sfd.academic_year_id
    LEFT JOIN semesters sem ON sem.id = sfd.semester_id
    ${whereSql}
    ORDER BY sfd.id DESC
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
 * Update concession details and recalculate net_payable and balance_amount.
 *
 * @param {number|string} id
 * @param {object} data
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<boolean>}
 */
async function updateConcession(id, data, client = null) {
  const sql = `
    UPDATE student_fee_dues
    SET 
      concession_amount = ?,
      concession_reason = ?,
      net_payable = ?,
      balance_amount = ?,
      status = ?
    WHERE id = ?;
  `;
  const params = [
    data.concessionAmount,
    data.concessionReason,
    data.netPayable,
    data.balanceAmount,
    data.status,
    id
  ];

  const executor = client ? client.query.bind(client) : query;
  const [result] = await executor(sql, params);
  return result.affectedRows > 0;
}

/**
 * Update paid amount, balance amount, and due status after a payment, refund, or reversal.
 *
 * @param {number|string} id
 * @param {object} data
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<boolean>}
 */
async function updatePaymentProgress(id, data, client = null) {
  const sql = `
    UPDATE student_fee_dues
    SET 
      paid_amount = ?,
      balance_amount = ?,
      status = ?
    WHERE id = ?;
  `;
  const params = [
    data.paidAmount,
    data.balanceAmount,
    data.status,
    id
  ];

  const executor = client ? client.query.bind(client) : query;
  const [result] = await executor(sql, params);
  return result.affectedRows > 0;
}

/**
 * Find students with overdue fee payments or unpaid balances past due date.
 *
 * @param {object} options
 * @returns {Promise<{items: Array<object>, total: number, page: number, limit: number}>}
 */
async function findDefaulters({
  academicYearId,
  semesterId,
  courseId,
  page = 1,
  limit = 20
} = {}) {
  const whereClauses = [
    'sfd.balance_amount > 0',
    '(sfd.status = "OVERDUE" OR sfd.due_date < CURDATE())'
  ];
  const params = [];

  if (academicYearId) {
    whereClauses.push('sfd.academic_year_id = ?');
    params.push(academicYearId);
  }
  if (semesterId) {
    whereClauses.push('sfd.semester_id = ?');
    params.push(semesterId);
  }
  if (courseId) {
    whereClauses.push('fs.course_id = ?');
    params.push(courseId);
  }

  const whereSql = `WHERE ${whereClauses.join(' AND ')}`;

  const countSql = `
    SELECT COUNT(*) AS total
    FROM student_fee_dues sfd
    JOIN fee_structures fs ON fs.id = sfd.fee_structure_id
    ${whereSql};
  `;
  const [countRows] = await query(countSql, params);
  const total = countRows[0].total;

  const offset = (Math.max(1, page) - 1) * Math.max(1, limit);
  const dataSql = `
    SELECT 
      sfd.id AS due_id,
      sfd.student_id,
      s.registration_number,
      u.first_name,
      u.last_name,
      u.email,
      s.primary_contact_phone,
      c.code AS course_code,
      c.name AS course_name,
      ay.code AS academic_year_code,
      sem.semester_number,
      sfd.net_payable,
      sfd.paid_amount,
      sfd.balance_amount,
      sfd.due_date,
      DATEDIFF(CURDATE(), sfd.due_date) AS days_overdue,
      sfd.status
    FROM student_fee_dues sfd
    JOIN students s ON s.id = sfd.student_id
    JOIN users u ON u.id = s.user_id
    JOIN fee_structures fs ON fs.id = sfd.fee_structure_id
    JOIN courses c ON c.id = fs.course_id
    JOIN academic_years ay ON ay.id = sfd.academic_year_id
    LEFT JOIN semesters sem ON sem.id = sfd.semester_id
    ${whereSql}
    ORDER BY days_overdue DESC, sfd.balance_amount DESC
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
 * Retrieve high-level institutional financial summary across student dues.
 *
 * @param {object} options
 * @returns {Promise<object>}
 */
async function getLedgerSummary({ academicYearId, semesterId, courseId } = {}) {
  const whereClauses = [];
  const params = [];

  if (academicYearId) {
    whereClauses.push('sfd.academic_year_id = ?');
    params.push(academicYearId);
  }
  if (semesterId) {
    whereClauses.push('sfd.semester_id = ?');
    params.push(semesterId);
  }
  if (courseId) {
    whereClauses.push('fs.course_id = ?');
    params.push(courseId);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  const sql = `
    SELECT 
      COUNT(sfd.id) AS total_assessments,
      COALESCE(SUM(sfd.gross_amount), 0.00) AS total_gross_amount,
      COALESCE(SUM(sfd.concession_amount), 0.00) AS total_concession_amount,
      COALESCE(SUM(sfd.net_payable), 0.00) AS total_net_payable,
      COALESCE(SUM(sfd.paid_amount), 0.00) AS total_paid_amount,
      COALESCE(SUM(sfd.balance_amount), 0.00) AS total_balance_amount,
      SUM(CASE WHEN sfd.status = 'PAID' THEN 1 ELSE 0 END) AS paid_count,
      SUM(CASE WHEN sfd.status = 'PARTIALLY_PAID' THEN 1 ELSE 0 END) AS partial_count,
      SUM(CASE WHEN sfd.status = 'UNPAID' THEN 1 ELSE 0 END) AS unpaid_count,
      SUM(CASE WHEN sfd.status = 'OVERDUE' OR (sfd.balance_amount > 0 AND sfd.due_date < CURDATE()) THEN 1 ELSE 0 END) AS overdue_count
    FROM student_fee_dues sfd
    JOIN fee_structures fs ON fs.id = sfd.fee_structure_id
    ${whereSql};
  `;
  const [rows] = await query(sql, params);
  return rows[0];
}

module.exports = {
  create,
  findById,
  findByStudentAndTerm,
  listByStudent,
  list,
  updateConcession,
  updatePaymentProgress,
  findDefaulters,
  getLedgerSummary
};

