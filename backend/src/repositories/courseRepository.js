/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Course / Degree Program Data Access Repository
 */

const { query } = require('../config/database');

/**
 * List all courses with optional department and degree filters.
 *
 * @param {object} [filters]
 * @param {number|string} [filters.departmentId]
 * @param {'UNDERGRADUATE'|'POSTGRADUATE'|'DIPLOMA'} [filters.degreeLevel]
 * @param {string} [filters.search]
 * @returns {Promise<Array<object>>}
 */
async function findAll({ departmentId = null, degreeLevel = null, search = null } = {}) {
  let sql = `
    SELECT 
      c.id,
      c.department_id,
      d.code AS department_code,
      d.name AS department_name,
      c.code,
      c.name,
      c.duration_years,
      c.total_semesters,
      c.degree_level,
      c.created_at,
      c.updated_at,
      (SELECT COUNT(*) FROM batches b WHERE b.course_id = c.id) AS batch_count
    FROM courses c
    JOIN departments d ON d.id = c.department_id
    WHERE c.deleted_at IS NULL AND d.deleted_at IS NULL
  `;
  const params = [];

  if (departmentId) {
    sql += ` AND c.department_id = ?`;
    params.push(departmentId);
  }

  if (degreeLevel) {
    sql += ` AND c.degree_level = ?`;
    params.push(degreeLevel);
  }

  if (search) {
    sql += ` AND (c.code LIKE ? OR c.name LIKE ?)`;
    const searchPattern = `%${search.trim()}%`;
    params.push(searchPattern, searchPattern);
  }

  sql += ` ORDER BY d.code ASC, c.code ASC;`;
  const [rows] = await query(sql, params);
  return rows;
}

/**
 * Find course by primary key ID.
 *
 * @param {number|string} id
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  const sql = `
    SELECT 
      c.id,
      c.department_id,
      d.code AS department_code,
      d.name AS department_name,
      c.code,
      c.name,
      c.duration_years,
      c.total_semesters,
      c.degree_level,
      c.created_at,
      c.updated_at
    FROM courses c
    JOIN departments d ON d.id = c.department_id
    WHERE c.id = ? AND c.deleted_at IS NULL
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  return rows[0] || null;
}

/**
 * Find course by unique code.
 *
 * @param {string} code
 * @returns {Promise<object|null>}
 */
async function findByCode(code) {
  const sql = `
    SELECT id, department_id, code, name
    FROM courses
    WHERE code = ? AND deleted_at IS NULL
    LIMIT 1;
  `;
  const [rows] = await query(sql, [code.toUpperCase().trim()]);
  return rows[0] || null;
}

/**
 * Create a new course.
 *
 * @param {object} courseData
 * @returns {Promise<number>} Inserted course ID.
 */
async function create({ departmentId, code, name, durationYears, totalSemesters, degreeLevel }) {
  const sql = `
    INSERT INTO courses (department_id, code, name, duration_years, total_semesters, degree_level)
    VALUES (?, ?, ?, ?, ?, ?);
  `;
  const [result] = await query(sql, [
    departmentId,
    code.toUpperCase().trim(),
    name.trim(),
    durationYears,
    totalSemesters,
    degreeLevel
  ]);
  return result.insertId;
}

/**
 * Update an existing course.
 *
 * @param {number|string} id
 * @param {object} updates
 */
async function update(id, { name, durationYears, totalSemesters, degreeLevel }) {
  const fields = [];
  const params = [];

  if (name !== undefined) {
    fields.push('name = ?');
    params.push(name.trim());
  }
  if (durationYears !== undefined) {
    fields.push('duration_years = ?');
    params.push(durationYears);
  }
  if (totalSemesters !== undefined) {
    fields.push('total_semesters = ?');
    params.push(totalSemesters);
  }
  if (degreeLevel !== undefined) {
    fields.push('degree_level = ?');
    params.push(degreeLevel);
  }

  if (fields.length === 0) return;

  const sql = `UPDATE courses SET ${fields.join(', ')} WHERE id = ? AND deleted_at IS NULL;`;
  params.push(id);
  await query(sql, params);
}

/**
 * Soft-delete a course.
 *
 * @param {number|string} id
 */
async function softDelete(id) {
  const sql = `UPDATE courses SET deleted_at = CURRENT_TIMESTAMP WHERE id = ?;`;
  await query(sql, [id]);
}

/**
 * Count active batches under this course.
 *
 * @param {number|string} courseId
 * @returns {Promise<number>}
 */
async function countActiveBatches(courseId) {
  const sql = `SELECT COUNT(*) AS total FROM batches WHERE course_id = ?;`;
  const [rows] = await query(sql, [courseId]);
  return rows[0].total;
}

module.exports = {
  findAll,
  findById,
  findByCode,
  create,
  update,
  softDelete,
  countActiveBatches
};

