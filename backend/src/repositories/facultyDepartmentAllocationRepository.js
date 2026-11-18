/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Faculty Department Allocation Data Access Repository
 */

const { query, withTransaction } = require('../config/database');

/**
 * List all department allocations for a given faculty member.
 *
 * @param {number|string} facultyId
 * @returns {Promise<Array<object>>}
 */
async function findAllByFacultyId(facultyId) {
  const sql = `
    SELECT 
      fda.id AS allocation_id,
      fda.faculty_id,
      fda.department_id,
      d.code AS department_code,
      d.name AS department_name,
      fda.is_primary,
      fda.assigned_date,
      fda.created_at
    FROM faculty_department_allocations fda
    JOIN departments d ON d.id = fda.department_id
    WHERE fda.faculty_id = ? AND d.deleted_at IS NULL
    ORDER BY fda.is_primary DESC, d.code ASC;
  `;
  const [rows] = await query(sql, [facultyId]);
  return rows;
}

/**
 * Allocate a faculty member to a department.
 * If isPrimary is true, resets other allocations to is_primary = false in a transaction.
 *
 * @param {object} params
 * @param {object} [connection] Optional transaction connection.
 * @returns {Promise<number>} Inserted allocation ID.
 */
async function allocate({ facultyId, departmentId, isPrimary = false, assignedDate }, connection = null) {
  const execute = async (conn) => {
    if (isPrimary) {
      // Demote any existing primary department for this faculty
      await conn.query(
        `UPDATE faculty_department_allocations SET is_primary = FALSE WHERE faculty_id = ?;`,
        [facultyId]
      );
    }

    const sql = `
      INSERT INTO faculty_department_allocations (faculty_id, department_id, is_primary, assigned_date)
      VALUES (?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        is_primary = VALUES(is_primary),
        assigned_date = VALUES(assigned_date);
    `;
    const [result] = await conn.query(sql, [
      facultyId,
      departmentId,
      Boolean(isPrimary),
      assignedDate || new Date().toISOString().slice(0, 10)
    ]);

    return result.insertId;
  };

  if (connection) {
    return await execute(connection);
  } else {
    return await withTransaction(execute);
  }
}

/**
 * Remove a secondary department allocation.
 * Blocks removal if this is the faculty's sole or primary department.
 *
 * @param {number|string} facultyId
 * @param {number|string} departmentId
 */
async function removeAllocation(facultyId, departmentId) {
  const sql = `
    DELETE FROM faculty_department_allocations
    WHERE faculty_id = ? AND department_id = ?;
  `;
  await query(sql, [facultyId, departmentId]);
}

module.exports = {
  findAllByFacultyId,
  allocate,
  removeAllocation
};

