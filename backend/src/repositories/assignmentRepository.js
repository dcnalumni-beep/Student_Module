/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Coursework Assignments Data Access Repository
 */

const { query } = require('../config/database');

/**
 * List assignments with entity joins, submission counters, and pagination.
 *
 * @param {object} [options]
 * @returns {Promise<{ assignments: Array<object>, total: number }>}
 */
async function findAll({
  subjectId = null,
  facultyId = null,
  sectionId = null,
  page = 1,
  limit = 20
} = {}) {
  const whereClauses = ['a.deleted_at IS NULL'];
  const params = [];

  if (subjectId) {
    whereClauses.push('a.subject_id = ?');
    params.push(subjectId);
  }
  if (facultyId) {
    whereClauses.push('a.faculty_id = ?');
    params.push(facultyId);
  }
  if (sectionId) {
    whereClauses.push('a.section_id = ?');
    params.push(sectionId);
  }

  const whereSql = `WHERE ${whereClauses.join(' AND ')}`;

  // 1. Total count
  const countSql = `SELECT COUNT(*) AS total FROM assignments a ${whereSql};`;
  const [countRows] = await query(countSql, params);
  const total = countRows[0].total;

  // 2. Paginated rows
  const offset = (Math.max(1, page) - 1) * Math.max(1, limit);
  const dataSql = `
    SELECT 
      a.id,
      a.subject_id,
      sub.code AS subject_code,
      sub.name AS subject_name,
      a.faculty_id,
      f.employee_id AS faculty_employee_id,
      CONCAT(u.first_name, ' ', u.last_name) AS faculty_name,
      a.section_id,
      sec.name AS section_name,
      b.name AS batch_name,
      c.code AS course_code,
      a.title,
      a.description,
      a.max_marks,
      a.due_date,
      a.attachment_path,
      a.created_at,
      (SELECT COUNT(*) FROM submissions sub_m WHERE sub_m.assignment_id = a.id) AS total_submissions,
      (SELECT COUNT(*) FROM submissions sub_m WHERE sub_m.assignment_id = a.id AND sub_m.status = 'EVALUATED') AS evaluated_submissions,
      (SELECT COUNT(*) FROM submissions sub_m WHERE sub_m.assignment_id = a.id AND sub_m.status = 'LATE') AS late_submissions
    FROM assignments a
    JOIN subjects sub ON sub.id = a.subject_id
    JOIN faculty f ON f.id = a.faculty_id
    JOIN users u ON u.id = f.user_id
    JOIN sections sec ON sec.id = a.section_id
    JOIN batches b ON b.id = sec.batch_id
    JOIN courses c ON c.id = b.course_id
    ${whereSql}
    ORDER BY a.due_date DESC, a.id DESC
    LIMIT ? OFFSET ?;
  `;

  const [assignments] = await query(dataSql, [...params, limit, offset]);

  return { assignments, total };
}

/**
 * Find assignment by primary key ID.
 *
 * @param {number|string} id
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  const sql = `
    SELECT 
      a.id,
      a.subject_id,
      sub.code AS subject_code,
      sub.name AS subject_name,
      a.faculty_id,
      f.employee_id AS faculty_employee_id,
      CONCAT(u.first_name, ' ', u.last_name) AS faculty_name,
      a.section_id,
      sec.name AS section_name,
      b.name AS batch_name,
      c.code AS course_code,
      a.title,
      a.description,
      a.max_marks,
      a.due_date,
      a.attachment_path,
      a.created_at,
      (SELECT COUNT(*) FROM submissions sub_m WHERE sub_m.assignment_id = a.id) AS total_submissions,
      (SELECT COUNT(*) FROM submissions sub_m WHERE sub_m.assignment_id = a.id AND sub_m.status = 'EVALUATED') AS evaluated_submissions,
      (SELECT COUNT(*) FROM submissions sub_m WHERE sub_m.assignment_id = a.id AND sub_m.status = 'LATE') AS late_submissions
    FROM assignments a
    JOIN subjects sub ON sub.id = a.subject_id
    JOIN faculty f ON f.id = a.faculty_id
    JOIN users u ON u.id = f.user_id
    JOIN sections sec ON sec.id = a.section_id
    JOIN batches b ON b.id = sec.batch_id
    JOIN courses c ON c.id = b.course_id
    WHERE a.id = ? AND a.deleted_at IS NULL
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  return rows[0] || null;
}

/**
 * Create a new coursework assignment.
 *
 * @param {object} params
 * @returns {Promise<number>} Inserted assignment ID.
 */
async function create({
  subjectId,
  facultyId,
  sectionId,
  title,
  description,
  maxMarks,
  dueDate,
  attachmentPath = null
}) {
  const sql = `
    INSERT INTO assignments (
      subject_id, faculty_id, section_id, title, description,
      max_marks, due_date, attachment_path
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?);
  `;
  const [result] = await query(sql, [
    subjectId,
    facultyId,
    sectionId,
    title.trim(),
    description.trim(),
    maxMarks,
    dueDate,
    attachmentPath || null
  ]);
  return result.insertId;
}

/**
 * Update an existing assignment.
 *
 * @param {number|string} id
 * @param {object} updates
 */
async function update(id, updates) {
  const fields = [];
  const params = [];

  const allowedFields = {
    title: 'title',
    description: 'description',
    maxMarks: 'max_marks',
    dueDate: 'due_date',
    attachmentPath: 'attachment_path'
  };

  for (const [key, col] of Object.entries(allowedFields)) {
    if (updates[key] !== undefined) {
      fields.push(`${col} = ?`);
      if (typeof updates[key] === 'string') {
        params.push(updates[key].trim());
      } else {
        params.push(updates[key]);
      }
    }
  }

  if (fields.length === 0) return;

  const sql = `UPDATE assignments SET ${fields.join(', ')} WHERE id = ? AND deleted_at IS NULL;`;
  params.push(id);
  await query(sql, params);
}

/**
 * Soft delete an assignment.
 *
 * @param {number|string} id
 */
async function softDelete(id) {
  const sql = `UPDATE assignments SET deleted_at = CURRENT_TIMESTAMP WHERE id = ?;`;
  await query(sql, [id]);
}

/**
 * Count submissions for an assignment.
 *
 * @param {number|string} assignmentId
 * @returns {Promise<number>}
 */
async function countSubmissions(assignmentId) {
  const sql = `SELECT COUNT(*) AS total FROM submissions WHERE assignment_id = ?;`;
  const [rows] = await query(sql, [assignmentId]);
  return rows[0].total;
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  softDelete,
  countSubmissions
};

