/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Faculty Employee & Profile Data Access Repository
 */

const { query } = require('../config/database');

/**
 * List faculty members with institutional department joins and pagination.
 *
 * @param {object} [options]
 * @returns {Promise<{ faculty: Array<object>, total: number }>}
 */
async function findAll({
  departmentId = null,
  status = null,
  employmentType = null,
  search = null,
  page = 1,
  limit = 20
} = {}) {
  let whereClauses = ['f.deleted_at IS NULL'];
  const params = [];

  if (departmentId) {
    whereClauses.push(`EXISTS (
      SELECT 1 FROM faculty_department_allocations fda 
      WHERE fda.faculty_id = f.id AND fda.department_id = ?
    )`);
    params.push(departmentId);
  }

  if (status) {
    whereClauses.push('f.status = ?');
    params.push(status);
  }

  if (employmentType) {
    whereClauses.push('f.employment_type = ?');
    params.push(employmentType);
  }

  if (search) {
    whereClauses.push(`(
      f.employee_id LIKE ? OR
      u.first_name LIKE ? OR
      u.last_name LIKE ? OR
      u.email LIKE ? OR
      f.designation LIKE ? OR
      f.specialization LIKE ?
    )`);
    const p = `%${search.trim()}%`;
    params.push(p, p, p, p, p, p);
  }

  const whereSql = `WHERE ${whereClauses.join(' AND ')}`;

  // 1. Total Count
  const countSql = `
    SELECT COUNT(*) AS total
    FROM faculty f
    JOIN users u ON u.id = f.user_id
    ${whereSql};
  `;
  const [countRows] = await query(countSql, params);
  const total = countRows[0].total;

  // 2. Paginated Data
  const offset = (Math.max(1, page) - 1) * Math.max(1, limit);
  const dataSql = `
    SELECT 
      f.id,
      f.user_id,
      u.first_name,
      u.last_name,
      u.email AS institutional_email,
      u.phone_number,
      f.employee_id,
      f.designation,
      f.qualification,
      f.joining_date,
      f.specialization,
      f.employment_type,
      f.status,
      f.created_at,
      primary_dept.id AS primary_department_id,
      primary_dept.code AS primary_department_code,
      primary_dept.name AS primary_department_name
    FROM faculty f
    JOIN users u ON u.id = f.user_id
    LEFT JOIN faculty_department_allocations pfda ON pfda.faculty_id = f.id AND pfda.is_primary = TRUE
    LEFT JOIN departments primary_dept ON primary_dept.id = pfda.department_id
    ${whereSql}
    ORDER BY f.id DESC
    LIMIT ? OFFSET ?;
  `;

  const [faculty] = await query(dataSql, [...params, limit, offset]);

  return { faculty, total };
}

/**
 * Find faculty by primary key ID with complete department allocation list.
 *
 * @param {number|string} id
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  const sql = `
    SELECT 
      f.id,
      f.user_id,
      u.first_name,
      u.last_name,
      u.email AS institutional_email,
      u.phone_number,
      u.status AS user_account_status,
      f.employee_id,
      f.designation,
      f.qualification,
      f.joining_date,
      f.specialization,
      f.employment_type,
      f.status,
      f.created_at,
      f.updated_at
    FROM faculty f
    JOIN users u ON u.id = f.user_id
    WHERE f.id = ? AND f.deleted_at IS NULL
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  const member = rows[0];
  if (!member) return null;

  // Retrieve department allocations
  const deptSql = `
    SELECT 
      fda.id AS allocation_id,
      fda.department_id,
      d.code AS department_code,
      d.name AS department_name,
      fda.is_primary,
      fda.assigned_date
    FROM faculty_department_allocations fda
    JOIN departments d ON d.id = fda.department_id
    WHERE fda.faculty_id = ? AND d.deleted_at IS NULL
    ORDER BY fda.is_primary DESC, d.code ASC;
  `;
  const [depts] = await query(deptSql, [id]);
  member.departments = depts;

  return member;
}

/**
 * Find faculty by linked user account ID.
 *
 * @param {number|string} userId
 * @returns {Promise<object|null>}
 */
async function findByUserId(userId) {
  const sql = `
    SELECT f.id, f.user_id, f.employee_id, f.designation, f.status
    FROM faculty f
    WHERE f.user_id = ? AND f.deleted_at IS NULL
    LIMIT 1;
  `;
  const [rows] = await query(sql, [userId]);
  return rows[0] || null;
}

/**
 * Find faculty by unique employee ID code.
 *
 * @param {string} employeeId
 * @returns {Promise<object|null>}
 */
async function findByEmployeeId(employeeId) {
  const sql = `
    SELECT f.id, f.user_id, f.employee_id, f.designation, f.status
    FROM faculty f
    WHERE f.employee_id = ? AND f.deleted_at IS NULL
    LIMIT 1;
  `;
  const [rows] = await query(sql, [employeeId.trim().toUpperCase()]);
  return rows[0] || null;
}

/**
 * Insert a new faculty employee record.
 *
 * @param {object} params
 * @param {object} [connection] Optional transaction connection.
 * @returns {Promise<number>} Inserted faculty ID.
 */
async function create(params, connection = null) {
  const sql = `
    INSERT INTO faculty (
      user_id, employee_id, designation, qualification, joining_date,
      specialization, employment_type, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?);
  `;
  const values = [
    params.userId,
    params.employeeId.trim().toUpperCase(),
    params.designation.trim(),
    params.qualification.trim(),
    params.joiningDate,
    params.specialization ? params.specialization.trim() : null,
    params.employmentType || 'PERMANENT',
    params.status || 'ACTIVE'
  ];

  if (connection) {
    const [result] = await connection.query(sql, values);
    return result.insertId;
  } else {
    const [result] = await query(sql, values);
    return result.insertId;
  }
}

/**
 * Update editable faculty profile fields.
 *
 * @param {number|string} id
 * @param {object} updates
 */
async function update(id, updates) {
  const fields = [];
  const params = [];

  const allowedFields = {
    designation: 'designation',
    qualification: 'qualification',
    specialization: 'specialization',
    employmentType: 'employment_type',
    status: 'status'
  };

  for (const [key, col] of Object.entries(allowedFields)) {
    if (updates[key] !== undefined) {
      fields.push(`${col} = ?`);
      params.push(updates[key]);
    }
  }

  if (fields.length === 0) return;

  const sql = `UPDATE faculty SET ${fields.join(', ')} WHERE id = ? AND deleted_at IS NULL;`;
  params.push(id);
  await query(sql, params);
}

/**
 * Update employment status.
 *
 * @param {number|string} id
 * @param {'ACTIVE'|'ON_LEAVE'|'RELIEVED'} status
 */
async function updateStatus(id, status) {
  const sql = `UPDATE faculty SET status = ? WHERE id = ? AND deleted_at IS NULL;`;
  await query(sql, [status, id]);
}

/**
 * Soft-delete a faculty record.
 *
 * @param {number|string} id
 */
async function softDelete(id) {
  const sql = `UPDATE faculty SET deleted_at = CURRENT_TIMESTAMP WHERE id = ?;`;
  await query(sql, [id]);
}

module.exports = {
  findAll,
  findById,
  findByUserId,
  findByEmployeeId,
  create,
  update,
  updateStatus,
  softDelete
};

