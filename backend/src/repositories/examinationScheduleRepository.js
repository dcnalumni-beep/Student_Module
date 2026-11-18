/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Examination Schedule & Paper Timing Data Access Repository
 */

const { query } = require('../config/database');

/**
 * List all subject papers scheduled within an examination series.
 *
 * @param {number|string} examinationId
 * @returns {Promise<Array<object>>}
 */
async function findSchedulesByExamId(examinationId) {
  const sql = `
    SELECT 
      es.id,
      es.examination_id,
      es.subject_id,
      sub.code AS subject_code,
      sub.name AS subject_name,
      sub.credits AS subject_credits,
      sub.type AS subject_type,
      sub.semester_number,
      es.exam_date,
      TIME_FORMAT(es.start_time, '%H:%i') AS start_time,
      TIME_FORMAT(es.end_time, '%H:%i') AS end_time,
      es.max_marks,
      es.passing_marks,
      (SELECT COUNT(*) FROM marks m WHERE m.examination_schedule_id = es.id) AS evaluated_students_count
    FROM examination_schedules es
    JOIN subjects sub ON sub.id = es.subject_id
    WHERE es.examination_id = ?
    ORDER BY es.exam_date ASC, es.start_time ASC;
  `;
  const [rows] = await query(sql, [examinationId]);
  return rows;
}

/**
 * Find examination schedule by primary key ID.
 *
 * @param {number|string} id
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  const sql = `
    SELECT 
      es.id,
      es.examination_id,
      e.name AS examination_name,
      e.type AS examination_type,
      e.status AS examination_status,
      e.semester_id,
      es.subject_id,
      sub.code AS subject_code,
      sub.name AS subject_name,
      sub.credits AS subject_credits,
      sub.type AS subject_type,
      es.exam_date,
      TIME_FORMAT(es.start_time, '%H:%i') AS start_time,
      TIME_FORMAT(es.end_time, '%H:%i') AS end_time,
      es.max_marks,
      es.passing_marks,
      (SELECT COUNT(*) FROM marks m WHERE m.examination_schedule_id = es.id) AS evaluated_students_count
    FROM examination_schedules es
    JOIN examinations e ON e.id = es.examination_id
    JOIN subjects sub ON sub.id = es.subject_id
    WHERE es.id = ?
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  return rows[0] || null;
}

/**
 * Find schedule by composite examination and subject key.
 *
 * @param {number|string} examinationId
 * @param {number|string} subjectId
 * @returns {Promise<object|null>}
 */
async function findByExamAndSubject(examinationId, subjectId) {
  const sql = `
    SELECT id, examination_id, subject_id, exam_date, max_marks, passing_marks
    FROM examination_schedules
    WHERE examination_id = ? AND subject_id = ?
    LIMIT 1;
  `;
  const [rows] = await query(sql, [examinationId, subjectId]);
  return rows[0] || null;
}

/**
 * Schedule a subject exam within an examination series.
 *
 * @param {object} params
 * @returns {Promise<number>} Inserted schedule ID.
 */
async function createSchedule({
  examinationId,
  subjectId,
  examDate,
  startTime,
  endTime,
  maxMarks,
  passingMarks
}) {
  const sql = `
    INSERT INTO examination_schedules (
      examination_id, subject_id, exam_date, start_time, end_time, max_marks, passing_marks
    ) VALUES (?, ?, ?, ?, ?, ?, ?);
  `;
  const [result] = await query(sql, [
    examinationId,
    subjectId,
    examDate,
    startTime,
    endTime,
    maxMarks,
    passingMarks
  ]);
  return result.insertId;
}

/**
 * Update an existing examination schedule.
 *
 * @param {number|string} id
 * @param {object} updates
 */
async function updateSchedule(id, updates) {
  const fields = [];
  const params = [];

  const allowedFields = {
    examDate: 'exam_date',
    startTime: 'start_time',
    endTime: 'end_time',
    maxMarks: 'max_marks',
    passingMarks: 'passing_marks'
  };

  for (const [key, col] of Object.entries(allowedFields)) {
    if (updates[key] !== undefined) {
      fields.push(`${col} = ?`);
      params.push(updates[key]);
    }
  }

  if (fields.length === 0) return;

  const sql = `UPDATE examination_schedules SET ${fields.join(', ')} WHERE id = ?;`;
  params.push(id);
  await query(sql, params);
}

/**
 * Delete an examination schedule by ID.
 *
 * @param {number|string} id
 */
async function deleteSchedule(id) {
  const sql = `DELETE FROM examination_schedules WHERE id = ?;`;
  await query(sql, [id]);
}

module.exports = {
  findSchedulesByExamId,
  findByExaminationId: findSchedulesByExamId,
  findById,
  findByExamAndSubject,
  createSchedule,
  updateSchedule,
  deleteSchedule
};

