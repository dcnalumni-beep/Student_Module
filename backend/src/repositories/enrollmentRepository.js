/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Student Term Progression & Section Enrollment Repository
 */

const { query, withTransaction } = require('../config/database');

/**
 * Find the single active term enrollment for a student.
 *
 * @param {number|string} studentId
 * @returns {Promise<object|null>}
 */
async function findCurrentEnrollment(studentId) {
  const sql = `
    SELECT 
      sse.id,
      sse.student_id,
      sse.academic_year_id,
      ay.code AS academic_year_code,
      sse.semester_id,
      sem.semester_number,
      sem.type AS semester_type,
      sse.section_id,
      sec.name AS section_name,
      sse.roll_number,
      sse.attempt_number,
      sse.enrollment_status,
      sse.is_current,
      sse.created_at
    FROM student_semester_enrollments sse
    JOIN academic_years ay ON ay.id = sse.academic_year_id
    JOIN semesters sem ON sem.id = sse.semester_id
    JOIN sections sec ON sec.id = sse.section_id
    WHERE sse.student_id = ? AND sse.is_current = TRUE
    LIMIT 1;
  `;
  const [rows] = await query(sql, [studentId]);
  return rows[0] || null;
}

/**
 * List historical progression records for a student across all semesters.
 *
 * @param {number|string} studentId
 * @returns {Promise<Array<object>>}
 */
async function findEnrollmentHistory(studentId) {
  const sql = `
    SELECT 
      sse.id,
      sse.academic_year_id,
      ay.code AS academic_year_code,
      sse.semester_id,
      sem.semester_number,
      sem.type AS semester_type,
      sse.section_id,
      sec.name AS section_name,
      sse.roll_number,
      sse.attempt_number,
      sse.enrollment_status,
      sse.is_current,
      sse.promoted_at,
      sse.promoted_by_user_id,
      CONCAT(u.first_name, ' ', u.last_name) AS promoted_by_name,
      sse.remarks,
      sse.created_at
    FROM student_semester_enrollments sse
    JOIN academic_years ay ON ay.id = sse.academic_year_id
    JOIN semesters sem ON sem.id = sse.semester_id
    JOIN sections sec ON sec.id = sse.section_id
    LEFT JOIN users u ON u.id = sse.promoted_by_user_id
    WHERE sse.student_id = ?
    ORDER BY sem.semester_number ASC, sse.attempt_number ASC;
  `;
  const [rows] = await query(sql, [studentId]);
  return rows;
}

/**
 * Enroll a student in a new term.
 * Atomically marks any previous active term as is_current = FALSE,
 * satisfying the uq_single_current_enrollment unique index on current_student_id.
 *
 * @param {object} params
 * @param {object} [connection] Optional transaction connection.
 * @returns {Promise<number>} Inserted enrollment ID.
 */
async function enrollStudentTerm(params, connection = null) {
  const execute = async (conn) => {
    // 1. Reset any existing current enrollment for this student
    await conn.query(
      `UPDATE student_semester_enrollments SET is_current = FALSE WHERE student_id = ? AND is_current = TRUE;`,
      [params.studentId]
    );

    // 2. Insert new current enrollment
    const sql = `
      INSERT INTO student_semester_enrollments (
        student_id, academic_year_id, semester_id, section_id,
        roll_number, attempt_number, enrollment_status, is_current, remarks
      ) VALUES (?, ?, ?, ?, ?, ?, ?, TRUE, ?);
    `;
    const [result] = await conn.query(sql, [
      params.studentId,
      params.academicYearId,
      params.semesterId,
      params.sectionId,
      params.rollNumber.trim(),
      params.attemptNumber || 1,
      params.enrollmentStatus || 'ENROLLED',
      params.remarks ? params.remarks.trim() : null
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
 * Formally sign off on student semester promotion or status update.
 *
 * @param {number|string} enrollmentId
 * @param {object} params
 */
async function promoteOrUpdateStatus(enrollmentId, { enrollmentStatus, promotedByUserId, remarks }) {
  const sql = `
    UPDATE student_semester_enrollments
    SET 
      enrollment_status = ?,
      promoted_by_user_id = ?,
      promoted_at = CURRENT_TIMESTAMP,
      remarks = COALESCE(?, remarks)
    WHERE id = ?;
  `;
  await query(sql, [enrollmentStatus, promotedByUserId || null, remarks ? remarks.trim() : null, enrollmentId]);
}

module.exports = {
  findCurrentEnrollment,
  findEnrollmentHistory,
  enrollStudentTerm,
  promoteOrUpdateStatus
};

