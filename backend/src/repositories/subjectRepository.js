/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Curriculum Subject & Syllabus Data Access Repository
 */

const { query } = require('../config/database');

/**
 * List curriculum subjects with department and course joins.
 *
 * @param {object} [options]
 * @returns {Promise<{ subjects: Array<object>, total: number }>}
 */
async function findAll({
  departmentId = null,
  courseId = null,
  semesterNumber = null,
  type = null,
  search = null,
  page = 1,
  limit = 20
} = {}) {
  let whereClauses = ['sub.deleted_at IS NULL'];
  const params = [];

  if (departmentId) {
    whereClauses.push('sub.department_id = ?');
    params.push(departmentId);
  }
  if (courseId) {
    whereClauses.push('sub.course_id = ?');
    params.push(courseId);
  }
  if (semesterNumber) {
    whereClauses.push('sub.semester_number = ?');
    params.push(semesterNumber);
  }
  if (type) {
    whereClauses.push('sub.type = ?');
    params.push(type);
  }
  if (search) {
    whereClauses.push('(sub.code LIKE ? OR sub.name LIKE ?)');
    const p = `%${search.trim()}%`;
    params.push(p, p);
  }

  const whereSql = `WHERE ${whereClauses.join(' AND ')}`;

  // 1. Total count
  const countSql = `SELECT COUNT(*) AS total FROM subjects sub ${whereSql};`;
  const [countRows] = await query(countSql, params);
  const total = countRows[0].total;

  // 2. Paginated data
  const offset = (Math.max(1, page) - 1) * Math.max(1, limit);
  const dataSql = `
    SELECT 
      sub.id,
      sub.department_id,
      d.code AS department_code,
      d.name AS department_name,
      sub.course_id,
      c.code AS course_code,
      c.name AS course_name,
      sub.code,
      sub.name,
      sub.semester_number,
      sub.credits,
      sub.type,
      sub.max_internal_marks,
      sub.max_external_marks,
      (sub.max_internal_marks + sub.max_external_marks) AS total_marks,
      sub.syllabus_summary,
      sub.created_at,
      sub.updated_at,
      (SELECT COUNT(*) FROM faculty_subject_allocations fsa WHERE fsa.subject_id = sub.id) AS active_allocations_count
    FROM subjects sub
    JOIN departments d ON d.id = sub.department_id
    JOIN courses c ON c.id = sub.course_id
    ${whereSql}
    ORDER BY c.code ASC, sub.semester_number ASC, sub.code ASC
    LIMIT ? OFFSET ?;
  `;

  const [subjects] = await query(dataSql, [...params, limit, offset]);

  return { subjects, total };
}

/**
 * Find subject by primary key ID.
 *
 * @param {number|string} id
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  const sql = `
    SELECT 
      sub.id,
      sub.department_id,
      d.code AS department_code,
      d.name AS department_name,
      sub.course_id,
      c.code AS course_code,
      c.name AS course_name,
      sub.code,
      sub.name,
      sub.semester_number,
      sub.credits,
      sub.type,
      sub.max_internal_marks,
      sub.max_external_marks,
      (sub.max_internal_marks + sub.max_external_marks) AS total_marks,
      sub.syllabus_summary,
      sub.created_at,
      sub.updated_at
    FROM subjects sub
    JOIN departments d ON d.id = sub.department_id
    JOIN courses c ON c.id = sub.course_id
    WHERE sub.id = ? AND sub.deleted_at IS NULL
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  return rows[0] || null;
}

/**
 * Find subject by unique subject code.
 *
 * @param {string} code
 * @returns {Promise<object|null>}
 */
async function findByCode(code) {
  const sql = `
    SELECT id, department_id, course_id, code, name, semester_number, credits, type
    FROM subjects
    WHERE code = ? AND deleted_at IS NULL
    LIMIT 1;
  `;
  const [rows] = await query(sql, [code.trim().toUpperCase()]);
  return rows[0] || null;
}

/**
 * Create a new curriculum subject.
 *
 * @param {object} params
 * @returns {Promise<number>} Inserted subject ID.
 */
async function create(params) {
  const sql = `
    INSERT INTO subjects (
      department_id, course_id, code, name, semester_number, credits,
      type, max_internal_marks, max_external_marks, syllabus_summary
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
  `;
  const [result] = await query(sql, [
    params.departmentId,
    params.courseId,
    params.code.trim().toUpperCase(),
    params.name.trim(),
    params.semesterNumber,
    params.credits,
    params.type,
    params.maxInternalMarks !== undefined ? params.maxInternalMarks : 40,
    params.maxExternalMarks !== undefined ? params.maxExternalMarks : 60,
    params.syllabusSummary ? params.syllabusSummary.trim() : null
  ]);
  return result.insertId;
}

/**
 * Update an existing curriculum subject.
 *
 * @param {number|string} id
 * @param {object} updates
 */
async function update(id, updates) {
  const fields = [];
  const params = [];

  const allowedFields = {
    name: 'name',
    semesterNumber: 'semester_number',
    credits: 'credits',
    type: 'type',
    maxInternalMarks: 'max_internal_marks',
    maxExternalMarks: 'max_external_marks',
    syllabusSummary: 'syllabus_summary'
  };

  for (const [key, col] of Object.entries(allowedFields)) {
    if (updates[key] !== undefined) {
      fields.push(`${col} = ?`);
      params.push(updates[key]);
    }
  }

  if (fields.length === 0) return;

  const sql = `UPDATE subjects SET ${fields.join(', ')} WHERE id = ? AND deleted_at IS NULL;`;
  params.push(id);
  await query(sql, params);
}

/**
 * Soft-delete a subject.
 *
 * @param {number|string} id
 */
async function softDelete(id) {
  const sql = `UPDATE subjects SET deleted_at = CURRENT_TIMESTAMP WHERE id = ?;`;
  await query(sql, [id]);
}

/**
 * Count active teaching allocations linked to this subject.
 *
 * @param {number|string} subjectId
 * @returns {Promise<number>}
 */
async function countActiveAllocations(subjectId) {
  const sql = `SELECT COUNT(*) AS total FROM faculty_subject_allocations WHERE subject_id = ?;`;
  const [rows] = await query(sql, [subjectId]);
  return rows[0].total;
}

module.exports = {
  findAll,
  findById,
  findByCode,
  create,
  update,
  softDelete,
  countActiveAllocations
};

