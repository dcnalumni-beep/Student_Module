/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Parent / Guardian & Relationship Data Access Repository
 */

const { query } = require('../config/database');

/**
 * List all parents/guardians linked to a student.
 *
 * @param {number|string} studentId
 * @returns {Promise<Array<object>>}
 */
async function findParentsByStudentId(studentId) {
  const sql = `
    SELECT 
      p.id AS parent_id,
      p.user_id,
      p.first_name,
      p.last_name,
      p.phone_number,
      p.email,
      p.occupation,
      p.annual_income,
      p.residential_address,
      spr.id AS relation_id,
      spr.relationship_type,
      spr.is_primary_contact,
      spr.can_access_portal,
      spr.emergency_priority,
      spr.created_at
    FROM student_parent_relations spr
    JOIN parents p ON p.id = spr.parent_id
    WHERE spr.student_id = ? AND p.deleted_at IS NULL
    ORDER BY spr.emergency_priority ASC, spr.is_primary_contact DESC;
  `;
  const [rows] = await query(sql, [studentId]);
  return rows;
}

/**
 * Find parent record by primary key ID.
 *
 * @param {number|string} id
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  const sql = `
    SELECT id, user_id, first_name, last_name, phone_number, email, occupation, annual_income, residential_address
    FROM parents
    WHERE id = ? AND deleted_at IS NULL
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  return rows[0] || null;
}

/**
 * Create a new parent/guardian profile.
 *
 * @param {object} params
 * @param {object} [connection] Optional transaction connection.
 * @returns {Promise<number>} Inserted parent ID.
 */
async function createParent(params, connection = null) {
  const sql = `
    INSERT INTO parents (user_id, first_name, last_name, phone_number, email, occupation, annual_income, residential_address)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?);
  `;
  const values = [
    params.userId || null,
    params.firstName.trim(),
    params.lastName.trim(),
    params.phoneNumber.trim(),
    params.email ? params.email.toLowerCase().trim() : null,
    params.occupation ? params.occupation.trim() : null,
    params.annualIncome || null,
    params.residentialAddress.trim()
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
 * Link a student to a parent record.
 *
 * @param {object} params
 * @param {object} [connection] Optional transaction connection.
 * @returns {Promise<number>} Inserted relation ID.
 */
async function linkStudentParent(params, connection = null) {
  const sql = `
    INSERT INTO student_parent_relations (
      student_id, parent_id, relationship_type, is_primary_contact, can_access_portal, emergency_priority
    ) VALUES (?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      relationship_type = VALUES(relationship_type),
      is_primary_contact = VALUES(is_primary_contact),
      can_access_portal = VALUES(can_access_portal),
      emergency_priority = VALUES(emergency_priority);
  `;
  const values = [
    params.studentId,
    params.parentId,
    params.relationshipType,
    Boolean(params.isPrimaryContact),
    params.canAccessPortal !== undefined ? Boolean(params.canAccessPortal) : true,
    params.emergencyPriority || 1
  ];

  if (connection) {
    const [result] = await connection.query(sql, values);
    return result.insertId;
  } else {
    const [result] = await query(sql, values);
    return result.insertId;
  }
}

module.exports = {
  findParentsByStudentId,
  findById,
  createParent,
  linkStudentParent
};

