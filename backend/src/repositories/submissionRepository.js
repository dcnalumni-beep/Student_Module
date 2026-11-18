/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Coursework Submissions & Evaluation Data Access Repository
 */

const { query } = require('../config/database');

/**
 * Insert or update a student coursework submission.
 *
 * @param {object} params
 * @returns {Promise<number>} Inserted or updated submission ID.
 */
async function createOrUpdate({
  assignmentId,
  studentId,
  submissionDate,
  filePath,
  fileName,
  status = 'SUBMITTED'
}) {
  const sql = `
    INSERT INTO submissions (
      assignment_id, student_id, submission_date, file_path, file_name, status
    ) VALUES (?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      submission_date = VALUES(submission_date),
      file_path = VALUES(file_path),
      file_name = VALUES(file_name),
      status = VALUES(status),
      updated_at = CURRENT_TIMESTAMP;
  `;
  const [result] = await query(sql, [
    assignmentId,
    studentId,
    submissionDate,
    filePath.trim(),
    fileName.trim(),
    status
  ]);
  return result.insertId || (await findByAssignmentAndStudent(assignmentId, studentId))?.id;
}

/**
 * Find submission by primary key ID.
 *
 * @param {number|string} id
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  const sql = `
    SELECT 
      sub.id,
      sub.assignment_id,
      a.title AS assignment_title,
      a.max_marks,
      a.due_date,
      sub.student_id,
      s.registration_number,
      u.first_name,
      u.last_name,
      u.email,
      sub.submission_date,
      sub.file_path,
      sub.file_name,
      sub.marks_awarded,
      sub.feedback,
      sub.status,
      sub.created_at,
      sub.updated_at
    FROM submissions sub
    JOIN assignments a ON a.id = sub.assignment_id
    JOIN students s ON s.id = sub.student_id
    JOIN users u ON u.id = s.user_id
    WHERE sub.id = ?
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  return rows[0] || null;
}

/**
 * Find submission by assignment ID and student ID.
 *
 * @param {number|string} assignmentId
 * @param {number|string} studentId
 * @returns {Promise<object|null>}
 */
async function findByAssignmentAndStudent(assignmentId, studentId) {
  const sql = `
    SELECT 
      sub.id,
      sub.assignment_id,
      sub.student_id,
      sub.submission_date,
      sub.file_path,
      sub.file_name,
      sub.marks_awarded,
      sub.feedback,
      sub.status,
      sub.created_at,
      sub.updated_at
    FROM submissions sub
    WHERE sub.assignment_id = ? AND sub.student_id = ?
    LIMIT 1;
  `;
  const [rows] = await query(sql, [assignmentId, studentId]);
  return rows[0] || null;
}

/**
 * List all submissions for an assignment.
 *
 * @param {number|string} assignmentId
 * @returns {Promise<Array<object>>}
 */
async function findSubmissionsByAssignmentId(assignmentId) {
  const sql = `
    SELECT 
      sub.id,
      sub.assignment_id,
      sub.student_id,
      s.registration_number,
      u.first_name,
      u.last_name,
      u.email,
      sub.submission_date,
      sub.file_path,
      sub.file_name,
      sub.marks_awarded,
      sub.feedback,
      sub.status,
      sub.created_at,
      sub.updated_at
    FROM submissions sub
    JOIN students s ON s.id = sub.student_id
    JOIN users u ON u.id = s.user_id
    WHERE sub.assignment_id = ?
    ORDER BY sub.submission_date ASC;
  `;
  const [rows] = await query(sql, [assignmentId]);
  return rows;
}

/**
 * List submissions by a specific student.
 *
 * @param {number|string} studentId
 * @returns {Promise<Array<object>>}
 */
async function findSubmissionsByStudentId(studentId) {
  const sql = `
    SELECT 
      sub.id,
      sub.assignment_id,
      a.title AS assignment_title,
      a.max_marks,
      a.due_date,
      sb.code AS subject_code,
      sb.name AS subject_name,
      sub.submission_date,
      sub.file_name,
      sub.marks_awarded,
      sub.feedback,
      sub.status,
      sub.created_at
    FROM submissions sub
    JOIN assignments a ON a.id = sub.assignment_id
    JOIN subjects sb ON sb.id = a.subject_id
    WHERE sub.student_id = ? AND a.deleted_at IS NULL
    ORDER BY sub.submission_date DESC;
  `;
  const [rows] = await query(sql, [studentId]);
  return rows;
}

/**
 * Grade a student submission.
 *
 * @param {number|string} id
 * @param {object} params
 */
async function gradeSubmission(id, { marksAwarded, feedback }) {
  const sql = `
    UPDATE submissions 
    SET marks_awarded = ?, feedback = ?, status = 'EVALUATED', updated_at = CURRENT_TIMESTAMP
    WHERE id = ?;
  `;
  await query(sql, [
    marksAwarded,
    feedback ? feedback.trim() : null,
    id
  ]);
}

/**
 * Retrieve statistical performance analytics for an assignment.
 *
 * @param {number|string} assignmentId
 * @returns {Promise<object>}
 */
async function getAssignmentStats(assignmentId) {
  const sql = `
    SELECT 
      COUNT(sub.id) AS total_submissions,
      SUM(CASE WHEN sub.status = 'EVALUATED' THEN 1 ELSE 0 END) AS evaluated_count,
      SUM(CASE WHEN sub.status = 'LATE' THEN 1 ELSE 0 END) AS late_count,
      ROUND(AVG(sub.marks_awarded), 2) AS average_marks,
      MAX(sub.marks_awarded) AS highest_marks,
      MIN(sub.marks_awarded) AS lowest_marks
    FROM submissions sub
    WHERE sub.assignment_id = ?;
  `;
  const [rows] = await query(sql, [assignmentId]);
  const row = rows[0] || {};
  return {
    totalSubmissions: Number(row.total_submissions || 0),
    evaluatedCount: Number(row.evaluated_count || 0),
    lateCount: Number(row.late_count || 0),
    averageMarks: parseFloat(row.average_marks || 0),
    highestMarks: parseFloat(row.highest_marks || 0),
    lowestMarks: parseFloat(row.lowest_marks || 0)
  };
}

module.exports = {
  createOrUpdate,
  findById,
  findByAssignmentAndStudent,
  findSubmissionsByAssignmentId,
  findSubmissionsByStudentId,
  gradeSubmission,
  getAssignmentStats
};

