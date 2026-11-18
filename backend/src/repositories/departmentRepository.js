/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Department Data Access Repository
 */

const { query } = require('../config/database');

/**
 * List all departments with optional filtering and active course counts.
 *
 * @param {object} [filters]
 * @param {'ACTIVE'|'INACTIVE'} [filters.status]
 * @param {string} [filters.search]
 * @returns {Promise<Array<object>>}
 */
async function findAll({ status = null, search = null } = {}) {
  let sql = `
    SELECT 
      d.id,
      d.code,
      d.name,
      d.hod_user_id,
      CONCAT(u.first_name, ' ', u.last_name) AS hod_name,
      u.email AS hod_email,
      d.status,
      d.created_at,
      d.updated_at,
      (SELECT COUNT(*) FROM courses c WHERE c.department_id = d.id AND c.deleted_at IS NULL) AS course_count,
      (SELECT COUNT(*) FROM faculty_department_allocations fda JOIN faculty f ON f.id = fda.faculty_id WHERE fda.department_id = d.id AND f.deleted_at IS NULL) AS faculty_count
    FROM departments d
    LEFT JOIN users u ON u.id = d.hod_user_id
    WHERE d.deleted_at IS NULL
  `;
  const params = [];

  if (status) {
    sql += ` AND d.status = ?`;
    params.push(status);
  }

  if (search) {
    sql += ` AND (d.code LIKE ? OR d.name LIKE ?)`;
    const searchPattern = `%${search.trim()}%`;
    params.push(searchPattern, searchPattern);
  }

  sql += ` ORDER BY d.code ASC;`;
  const [rows] = await query(sql, params);
  return rows;
}

/**
 * Find department by primary key ID.
 *
 * @param {number|string} id
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  const sql = `
    SELECT 
      d.id,
      d.code,
      d.name,
      d.hod_user_id,
      CONCAT(u.first_name, ' ', u.last_name) AS hod_name,
      u.email AS hod_email,
      d.status,
      d.created_at,
      d.updated_at
    FROM departments d
    LEFT JOIN users u ON u.id = d.hod_user_id
    WHERE d.id = ? AND d.deleted_at IS NULL
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  return rows[0] || null;
}

/**
 * Find department by unique code.
 *
 * @param {string} code
 * @returns {Promise<object|null>}
 */
async function findByCode(code) {
  const sql = `
    SELECT id, code, name, hod_user_id, status
    FROM departments
    WHERE code = ? AND deleted_at IS NULL
    LIMIT 1;
  `;
  const [rows] = await query(sql, [code.toUpperCase().trim()]);
  return rows[0] || null;
}

/**
 * Create a new department.
 *
 * @param {object} deptData
 * @returns {Promise<number>} Inserted department ID.
 */
async function create({ code, name, hodUserId = null, status = 'ACTIVE' }) {
  const sql = `
    INSERT INTO departments (code, name, hod_user_id, status)
    VALUES (?, ?, ?, ?);
  `;
  const [result] = await query(sql, [
    code.toUpperCase().trim(),
    name.trim(),
    hodUserId || null,
    status
  ]);
  return result.insertId;
}

/**
 * Update an existing department.
 *
 * @param {number|string} id
 * @param {object} updates
 */
async function update(id, { name, hodUserId, status }) {
  const fields = [];
  const params = [];

  if (name !== undefined) {
    fields.push('name = ?');
    params.push(name.trim());
  }
  if (hodUserId !== undefined) {
    fields.push('hod_user_id = ?');
    params.push(hodUserId || null);
  }
  if (status !== undefined) {
    fields.push('status = ?');
    params.push(status);
  }

  if (fields.length === 0) return;

  const sql = `UPDATE departments SET ${fields.join(', ')} WHERE id = ? AND deleted_at IS NULL;`;
  params.push(id);
  await query(sql, params);
}

/**
 * Soft-delete a department.
 *
 * @param {number|string} id
 */
async function softDelete(id) {
  const sql = `UPDATE departments SET deleted_at = CURRENT_TIMESTAMP WHERE id = ?;`;
  await query(sql, [id]);
}

/**
 * Count active courses under this department.
 *
 * @param {number|string} departmentId
 * @returns {Promise<number>}
 */
async function countActiveCourses(departmentId) {
  const sql = `
    SELECT COUNT(*) AS total
    FROM courses
    WHERE department_id = ? AND deleted_at IS NULL;
  `;
  const [rows] = await query(sql, [departmentId]);
  return rows[0].total;
}

module.exports = {
  findAll,
  findById,
  findByCode,
  create,
  update,
  softDelete,
  countActiveCourses
};

