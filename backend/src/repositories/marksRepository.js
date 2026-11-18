/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Student Marks, Grading & GPA Analytics Repository
 */

const { query } = require('../config/database');

/**
 * Bulk insert or update student examination marks with computed grades.
 *
 * @param {number|string} examinationScheduleId
 * @param {Array<{ studentId: number|string, marksObtained: number|null, isAbsent: boolean, gradeLetter: string, gradePoint: number, remarks?: string }>} marksEntries
 * @param {number|string} [evaluatorFacultyId]
 * @param {object} [connection]
 */
async function createOrUpdateBulk(
  examinationScheduleId,
  marksEntries,
  evaluatorFacultyId = null,
  connection = null
) {
  if (!marksEntries || marksEntries.length === 0) return;

  const valuePlaceholders = [];
  const params = [];

  for (const entry of marksEntries) {
    valuePlaceholders.push('(?, ?, ?, ?, ?, ?, ?, ?)');
    params.push(
      examinationScheduleId,
      entry.studentId,
      entry.marksObtained !== undefined ? entry.marksObtained : null,
      Boolean(entry.isAbsent),
      entry.gradeLetter,
      entry.gradePoint,
      evaluatorFacultyId || null,
      entry.remarks ? entry.remarks.trim() : null
    );
  }

  const sql = `
    INSERT INTO marks (
      examination_schedule_id, student_id, marks_obtained, is_absent,
      grade_letter, grade_point, evaluator_faculty_id, remarks
    ) VALUES ${valuePlaceholders.join(', ')}
    ON DUPLICATE KEY UPDATE
      marks_obtained = VALUES(marks_obtained),
      is_absent = VALUES(is_absent),
      grade_letter = VALUES(grade_letter),
      grade_point = VALUES(grade_point),
      evaluator_faculty_id = VALUES(evaluator_faculty_id),
      remarks = VALUES(remarks);
  `;

  const executor = connection ? connection.query.bind(connection) : query;
  await executor(sql, params);
}

/**
 * List all student marks for an examination schedule with demographic joins.
 *
 * @param {number|string} examinationScheduleId
 * @returns {Promise<Array<object>>}
 */
async function findMarksByScheduleId(examinationScheduleId) {
  const sql = `
    SELECT 
      m.id,
      m.examination_schedule_id,
      m.student_id,
      s.registration_number,
      u.first_name,
      u.last_name,
      u.email,
      m.marks_obtained,
      m.is_absent,
      m.grade_letter,
      m.grade_point,
      m.evaluator_faculty_id,
      m.remarks,
      m.created_at,
      m.updated_at
    FROM marks m
    JOIN students s ON s.id = m.student_id
    JOIN users u ON u.id = s.user_id
    WHERE m.examination_schedule_id = ?
    ORDER BY s.registration_number ASC;
  `;
  const [rows] = await query(sql, [examinationScheduleId]);
  return rows;
}

/**
 * Find full examination scorecard for a student across all subjects in an exam series.
 *
 * @param {number|string} studentId
 * @param {number|string} examinationId
 * @returns {Promise<Array<object>>}
 */
async function findStudentScorecard(studentId, examinationId) {
  const sql = `
    SELECT 
      es.id AS schedule_id,
      es.subject_id,
      sub.code AS subject_code,
      sub.name AS subject_name,
      sub.credits AS subject_credits,
      sub.type AS subject_type,
      es.exam_date,
      es.max_marks,
      es.passing_marks,
      m.id AS mark_id,
      m.marks_obtained,
      m.is_absent,
      m.grade_letter,
      m.grade_point,
      CASE 
        WHEN m.is_absent = TRUE THEN 'ABSENT'
        WHEN m.marks_obtained >= es.passing_marks THEN 'PASS'
        ELSE 'FAIL'
      END AS result_status,
      m.remarks
    FROM examination_schedules es
    JOIN subjects sub ON sub.id = es.subject_id
    LEFT JOIN marks m ON m.examination_schedule_id = es.id AND m.student_id = ?
    WHERE es.examination_id = ?
    ORDER BY sub.code ASC;
  `;
  const [rows] = await query(sql, [studentId, examinationId]);
  return rows;
}

/**
 * Calculate statistical performance metrics for a subject examination paper.
 *
 * @param {number|string} examinationScheduleId
 * @returns {Promise<object>}
 */
async function getSectionExamPerformance(examinationScheduleId) {
  const sql = `
    SELECT 
      COUNT(m.id) AS total_candidates,
      SUM(CASE WHEN m.is_absent = FALSE THEN 1 ELSE 0 END) AS present_count,
      SUM(CASE WHEN m.is_absent = TRUE THEN 1 ELSE 0 END) AS absent_count,
      SUM(CASE WHEN m.is_absent = FALSE AND m.marks_obtained >= es.passing_marks THEN 1 ELSE 0 END) AS pass_count,
      SUM(CASE WHEN m.is_absent = FALSE AND m.marks_obtained < es.passing_marks THEN 1 ELSE 0 END) AS fail_count,
      ROUND(AVG(CASE WHEN m.is_absent = FALSE THEN m.marks_obtained ELSE NULL END), 2) AS average_marks,
      MAX(CASE WHEN m.is_absent = FALSE THEN m.marks_obtained ELSE NULL END) AS highest_marks,
      MIN(CASE WHEN m.is_absent = FALSE THEN m.marks_obtained ELSE NULL END) AS lowest_marks,
      ROUND(
        (SUM(CASE WHEN m.is_absent = FALSE AND m.marks_obtained >= es.passing_marks THEN 1 ELSE 0 END) * 100.0) / 
        NULLIF(SUM(CASE WHEN m.is_absent = FALSE THEN 1 ELSE 0 END), 0), 2
      ) AS pass_percentage
    FROM examination_schedules es
    JOIN marks m ON m.examination_schedule_id = es.id
    WHERE es.id = ?
    GROUP BY es.id;
  `;
  const [rows] = await query(sql, [examinationScheduleId]);
  return rows[0] || {
    total_candidates: 0,
    present_count: 0,
    absent_count: 0,
    pass_count: 0,
    fail_count: 0,
    average_marks: 0.0,
    highest_marks: 0.0,
    lowest_marks: 0.0,
    pass_percentage: 0.0
  };
}

/**
 * Calculate credit-weighted Semester Grade Point Average (SGPA).
 *
 * @param {number|string} studentId
 * @param {number|string} semesterId
 * @returns {Promise<{ totalCredits: number, earnedCredits: number, sgpa: number }>}
 */
async function calculateStudentSemesterGPA(studentId, semesterId) {
  const sql = `
    SELECT 
      COALESCE(SUM(sub.credits), 0) AS total_credits,
      COALESCE(SUM(CASE WHEN m.grade_point > 0 THEN sub.credits ELSE 0 END), 0) AS earned_credits,
      ROUND(
        COALESCE(SUM(sub.credits * m.grade_point), 0) / 
        NULLIF(SUM(sub.credits), 0), 2
      ) AS sgpa
    FROM marks m
    JOIN examination_schedules es ON es.id = m.examination_schedule_id
    JOIN examinations e ON e.id = es.examination_id
    JOIN subjects sub ON sub.id = es.subject_id
    WHERE m.student_id = ?
      AND e.semester_id = ?
      AND e.type = 'SEMESTER_FINAL'
      AND e.status = 'PUBLISHED';
  `;
  const [rows] = await query(sql, [studentId, semesterId]);
  const row = rows[0] || {};
  return {
    totalCredits: parseFloat(row.total_credits || 0),
    earnedCredits: parseFloat(row.earned_credits || 0),
    sgpa: parseFloat(row.sgpa || 0)
  };
}

/**
 * Calculate Cumulative Grade Point Average (CGPA) across all published semester finals.
 *
 * @param {number|string} studentId
 * @returns {Promise<{ totalCredits: number, earnedCredits: number, cgpa: number }>}
 */
async function calculateStudentCumulativeGPA(studentId) {
  const sql = `
    SELECT 
      COALESCE(SUM(sub.credits), 0) AS total_credits,
      COALESCE(SUM(CASE WHEN m.grade_point > 0 THEN sub.credits ELSE 0 END), 0) AS earned_credits,
      ROUND(
        COALESCE(SUM(sub.credits * m.grade_point), 0) / 
        NULLIF(SUM(sub.credits), 0), 2
      ) AS cgpa
    FROM marks m
    JOIN examination_schedules es ON es.id = m.examination_schedule_id
    JOIN examinations e ON e.id = es.examination_id
    JOIN subjects sub ON sub.id = es.subject_id
    WHERE m.student_id = ?
      AND e.type = 'SEMESTER_FINAL'
      AND e.status = 'PUBLISHED';
  `;
  const [rows] = await query(sql, [studentId]);
  const row = rows[0] || {};
  return {
    totalCredits: parseFloat(row.total_credits || 0),
    earnedCredits: parseFloat(row.earned_credits || 0),
    cgpa: parseFloat(row.cgpa || 0)
  };
}

module.exports = {
  createOrUpdateBulk,
  findMarksByScheduleId,
  findStudentScorecard,
  getSectionExamPerformance,
  calculateStudentSemesterGPA,
  calculateStudentCumulativeGPA
};

