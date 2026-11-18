/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Student Demographic & Academic Profile Repository
 */

const { query } = require('../config/database');

/**
 * List students with detailed institutional joins and pagination.
 *
 * @param {object} [options]
 * @returns {Promise<{ students: Array<object>, total: number }>}
 */
async function findAll({
  departmentId = null,
  courseId = null,
  batchId = null,
  status = null,
  search = null,
  page = 1,
  limit = 20
} = {}) {
  let whereClauses = ['s.deleted_at IS NULL'];
  const params = [];

  if (departmentId) {
    whereClauses.push('s.department_id = ?');
    params.push(departmentId);
  }
  if (courseId) {
    whereClauses.push('s.course_id = ?');
    params.push(courseId);
  }
  if (batchId) {
    whereClauses.push('s.batch_id = ?');
    params.push(batchId);
  }
  if (status) {
    whereClauses.push('s.admission_status = ?');
    params.push(status);
  }
  if (search) {
    whereClauses.push(`(
      s.registration_number LIKE ? OR
      u.first_name LIKE ? OR
      u.last_name LIKE ? OR
      u.email LIKE ? OR
      s.primary_contact_phone LIKE ?
    )`);
    const p = `%${search.trim()}%`;
    params.push(p, p, p, p, p);
  }

  const whereSql = `WHERE ${whereClauses.join(' AND ')}`;

  // 1. Total record count
  const countSql = `
    SELECT COUNT(*) AS total
    FROM students s
    JOIN users u ON u.id = s.user_id
    ${whereSql};
  `;
  const [countRows] = await query(countSql, params);
  const total = countRows[0].total;

  // 2. Paginated data query
  const offset = (Math.max(1, page) - 1) * Math.max(1, limit);
  const dataSql = `
    SELECT 
      s.id,
      s.user_id,
      u.first_name,
      u.last_name,
      u.email AS institutional_email,
      s.registration_number,
      s.department_id,
      d.code AS department_code,
      d.name AS department_name,
      s.course_id,
      c.code AS course_code,
      c.name AS course_name,
      s.batch_id,
      b.name AS batch_name,
      s.admission_date,
      s.date_of_birth,
      s.gender,
      s.blood_group,
      s.primary_contact_phone,
      s.personal_email,
      s.admission_status,
      s.created_at,
      sse.semester_id AS current_semester_id,
      sem.semester_number AS current_semester_number,
      sec.id AS current_section_id,
      sec.name AS current_section_name,
      sse.roll_number AS current_roll_number
    FROM students s
    JOIN users u ON u.id = s.user_id
    JOIN departments d ON d.id = s.department_id
    JOIN courses c ON c.id = s.course_id
    JOIN batches b ON b.id = s.batch_id
    LEFT JOIN student_semester_enrollments sse ON sse.student_id = s.id AND sse.is_current = TRUE
    LEFT JOIN semesters sem ON sem.id = sse.semester_id
    LEFT JOIN sections sec ON sec.id = sse.section_id
    ${whereSql}
    ORDER BY s.id DESC
    LIMIT ? OFFSET ?;
  `;

  const [students] = await query(dataSql, [...params, limit, offset]);

  return { students, total };
}

/**
 * Find student by primary key ID with complete institutional and current term profile.
 *
 * @param {number|string} id
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  const sql = `
    SELECT 
      s.id,
      s.user_id,
      u.first_name,
      u.last_name,
      u.email AS institutional_email,
      u.status AS user_account_status,
      s.registration_number,
      s.department_id,
      d.code AS department_code,
      d.name AS department_name,
      s.course_id,
      c.code AS course_code,
      c.name AS course_name,
      s.batch_id,
      b.name AS batch_name,
      s.admission_date,
      s.date_of_birth,
      s.gender,
      s.blood_group,
      s.primary_contact_phone,
      s.personal_email,
      s.current_address,
      s.permanent_address,
      s.admission_status,
      s.created_at,
      s.updated_at,
      sse.id AS current_enrollment_id,
      sse.academic_year_id AS current_academic_year_id,
      ay.code AS current_academic_year_code,
      sse.semester_id AS current_semester_id,
      sem.semester_number AS current_semester_number,
      sec.id AS current_section_id,
      sec.name AS current_section_name,
      sse.roll_number AS current_roll_number
    FROM students s
    JOIN users u ON u.id = s.user_id
    JOIN departments d ON d.id = s.department_id
    JOIN courses c ON c.id = s.course_id
    JOIN batches b ON b.id = s.batch_id
    LEFT JOIN student_semester_enrollments sse ON sse.student_id = s.id AND sse.is_current = TRUE
    LEFT JOIN academic_years ay ON ay.id = sse.academic_year_id
    LEFT JOIN semesters sem ON sem.id = sse.semester_id
    LEFT JOIN sections sec ON sec.id = sse.section_id
    WHERE s.id = ? AND s.deleted_at IS NULL
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  return rows[0] || null;
}

/**
 * Find student profile by linked user account ID.
 *
 * @param {number|string} userId
 * @returns {Promise<object|null>}
 */
async function findByUserId(userId) {
  const sql = `
    SELECT s.id, s.user_id, s.registration_number, s.department_id, s.course_id, s.batch_id, s.admission_status
    FROM students s
    WHERE s.user_id = ? AND s.deleted_at IS NULL
    LIMIT 1;
  `;
  const [rows] = await query(sql, [userId]);
  return rows[0] || null;
}

/**
 * Find student by registration number (USN).
 *
 * @param {string} regNo
 * @returns {Promise<object|null>}
 */
async function findByRegistrationNumber(regNo) {
  const sql = `
    SELECT s.id, s.user_id, s.registration_number, s.admission_status
    FROM students s
    WHERE s.registration_number = ? AND s.deleted_at IS NULL
    LIMIT 1;
  `;
  const [rows] = await query(sql, [regNo.toUpperCase().trim()]);
  return rows[0] || null;
}

/**
 * Insert a new student master record.
 *
 * @param {object} params
 * @param {object} [connection] Optional transaction connection.
 * @returns {Promise<number>} Inserted student ID.
 */
async function create(params, connection = null) {
  const sql = `
    INSERT INTO students (
      user_id, department_id, course_id, batch_id, registration_number,
      admission_date, date_of_birth, gender, blood_group, primary_contact_phone,
      personal_email, current_address, permanent_address, admission_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
  `;
  const values = [
    params.userId,
    params.departmentId,
    params.courseId,
    params.batchId,
    params.registrationNumber.toUpperCase().trim(),
    params.admissionDate,
    params.dateOfBirth,
    params.gender,
    params.bloodGroup ? params.bloodGroup.toUpperCase().trim() : null,
    params.primaryContactPhone.trim(),
    params.personalEmail ? params.personalEmail.toLowerCase().trim() : null,
    params.currentAddress.trim(),
    params.permanentAddress.trim(),
    params.admissionStatus || 'ENROLLED'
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
 * Update editable student profile fields.
 *
 * @param {number|string} id
 * @param {object} updates
 */
async function update(id, updates) {
  const fields = [];
  const params = [];

  const allowedFields = {
    bloodGroup: 'blood_group',
    primaryContactPhone: 'primary_contact_phone',
    personalEmail: 'personal_email',
    currentAddress: 'current_address',
    permanentAddress: 'permanent_address',
    admissionStatus: 'admission_status'
  };

  for (const [key, col] of Object.entries(allowedFields)) {
    if (updates[key] !== undefined) {
      fields.push(`${col} = ?`);
      params.push(updates[key]);
    }
  }

  if (fields.length === 0) return;

  const sql = `UPDATE students SET ${fields.join(', ')} WHERE id = ? AND deleted_at IS NULL;`;
  params.push(id);
  await query(sql, params);
}

/**
 * Update admission status lifecycle.
 *
 * @param {number|string} id
 * @param {'ENROLLED'|'PROMOTED'|'DETAINED'|'DISCONTINUED'|'ALUMNI'|'SUSPENDED'} status
 */
async function updateStatus(id, status) {
  const sql = `UPDATE students SET admission_status = ? WHERE id = ? AND deleted_at IS NULL;`;
  await query(sql, [status, id]);
}

/**
 * Soft-delete a student.
 *
 * @param {number|string} id
 */
async function softDelete(id) {
  const sql = `UPDATE students SET deleted_at = CURRENT_TIMESTAMP WHERE id = ?;`;
  await query(sql, [id]);
}

module.exports = {
  findAll,
  findById,
  findByUserId,
  findByRegistrationNumber,
  create,
  update,
  updateStatus,
  softDelete
};

