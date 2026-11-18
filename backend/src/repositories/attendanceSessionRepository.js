/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Attendance Sessions Data Access Repository
 */

const { query } = require('../config/database');

/**
 * List attendance sessions with entity joins, record statistics, and pagination.
 *
 * @param {object} [options]
 * @returns {Promise<{ sessions: Array<object>, total: number }>}
 */
async function findAll({
  sectionId = null,
  semesterId = null,
  subjectId = null,
  facultyId = null,
  sessionDate = null,
  page = 1,
  limit = 20
} = {}) {
  const whereClauses = [];
  const params = [];

  if (sectionId) {
    whereClauses.push('asess.section_id = ?');
    params.push(sectionId);
  }
  if (semesterId) {
    whereClauses.push('asess.semester_id = ?');
    params.push(semesterId);
  }
  if (subjectId) {
    whereClauses.push('asess.subject_id = ?');
    params.push(subjectId);
  }
  if (facultyId) {
    whereClauses.push('asess.faculty_id = ?');
    params.push(facultyId);
  }
  if (sessionDate) {
    whereClauses.push('asr.session_date = ?');
    params.push(sessionDate);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  // 1. Total count
  const countSql = `
    SELECT COUNT(*) AS total
    FROM attendance_sessions asess
    JOIN attendance_slot_reservations asr ON asr.id = asess.attendance_slot_id
    ${whereSql};
  `;
  const [countRows] = await query(countSql, params);
  const total = countRows[0].total;

  // 2. Paginated rows
  const offset = (Math.max(1, page) - 1) * Math.max(1, limit);
  const dataSql = `
    SELECT 
      asess.id,
      asess.attendance_slot_id,
      asr.session_date,
      asr.slot_number,
      asr.session_type,
      asr.reservation_scope,
      asess.academic_year_id,
      ay.code AS academic_year_code,
      asess.semester_id,
      sem.semester_number,
      sem.type AS semester_type,
      asess.section_id,
      sec.name AS section_name,
      b.id AS batch_id,
      b.name AS batch_name,
      asess.subject_id,
      sub.code AS subject_code,
      sub.name AS subject_name,
      asess.faculty_id,
      f.employee_id AS faculty_employee_id,
      CONCAT(uf.first_name, ' ', uf.last_name) AS faculty_name,
      asess.sub_group,
      asess.topic_covered,
      asess.marked_by_user_id,
      CONCAT(um.first_name, ' ', um.last_name) AS marked_by_name,
      asess.created_at,
      COUNT(ar.id) AS total_enrolled,
      SUM(CASE WHEN ar.status = 'PRESENT' THEN 1 ELSE 0 END) AS present_count,
      SUM(CASE WHEN ar.status = 'ABSENT' THEN 1 ELSE 0 END) AS absent_count,
      SUM(CASE WHEN ar.status = 'LATE' THEN 1 ELSE 0 END) AS late_count,
      SUM(CASE WHEN ar.status = 'EXCUSED' THEN 1 ELSE 0 END) AS excused_count,
      ROUND(
        (SUM(CASE WHEN ar.status IN ('PRESENT', 'LATE', 'EXCUSED') THEN 1 ELSE 0 END) * 100.0) / 
        NULLIF(COUNT(ar.id), 0), 1
      ) AS attendance_percentage
    FROM attendance_sessions asess
    JOIN attendance_slot_reservations asr ON asr.id = asess.attendance_slot_id
    JOIN academic_years ay ON ay.id = asess.academic_year_id
    JOIN semesters sem ON sem.id = asess.semester_id
    JOIN sections sec ON sec.id = asess.section_id
    JOIN batches b ON b.id = sec.batch_id
    LEFT JOIN subjects sub ON sub.id = asess.subject_id
    JOIN faculty f ON f.id = asess.faculty_id
    JOIN users uf ON uf.id = f.user_id
    JOIN users um ON um.id = asess.marked_by_user_id
    LEFT JOIN attendance_records ar ON ar.session_id = asess.id
    ${whereSql}
    GROUP BY asess.id
    ORDER BY asr.session_date DESC, asr.slot_number DESC, asess.id DESC
    LIMIT ? OFFSET ?;
  `;

  const [sessions] = await query(dataSql, [...params, limit, offset]);

  return { sessions, total };
}

/**
 * Find attendance session by primary key ID.
 *
 * @param {number|string} id
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  const sql = `
    SELECT 
      asess.id,
      asess.attendance_slot_id,
      asr.session_date,
      asr.slot_number,
      asr.session_type,
      asr.reservation_scope,
      asess.academic_year_id,
      ay.code AS academic_year_code,
      asess.semester_id,
      sem.semester_number,
      sem.type AS semester_type,
      asess.section_id,
      sec.name AS section_name,
      b.id AS batch_id,
      b.name AS batch_name,
      asess.faculty_subject_allocation_id,
      asess.subject_id,
      sub.code AS subject_code,
      sub.name AS subject_name,
      asess.faculty_id,
      f.employee_id AS faculty_employee_id,
      CONCAT(uf.first_name, ' ', uf.last_name) AS faculty_name,
      asess.timetable_slot_id,
      asess.sub_group,
      asess.topic_covered,
      asess.marked_by_user_id,
      CONCAT(um.first_name, ' ', um.last_name) AS marked_by_name,
      asess.created_at,
      COUNT(ar.id) AS total_enrolled,
      SUM(CASE WHEN ar.status = 'PRESENT' THEN 1 ELSE 0 END) AS present_count,
      SUM(CASE WHEN ar.status = 'ABSENT' THEN 1 ELSE 0 END) AS absent_count,
      SUM(CASE WHEN ar.status = 'LATE' THEN 1 ELSE 0 END) AS late_count,
      SUM(CASE WHEN ar.status = 'EXCUSED' THEN 1 ELSE 0 END) AS excused_count,
      ROUND(
        (SUM(CASE WHEN ar.status IN ('PRESENT', 'LATE', 'EXCUSED') THEN 1 ELSE 0 END) * 100.0) / 
        NULLIF(COUNT(ar.id), 0), 1
      ) AS attendance_percentage
    FROM attendance_sessions asess
    JOIN attendance_slot_reservations asr ON asr.id = asess.attendance_slot_id
    JOIN academic_years ay ON ay.id = asess.academic_year_id
    JOIN semesters sem ON sem.id = asess.semester_id
    JOIN sections sec ON sec.id = asess.section_id
    JOIN batches b ON b.id = sec.batch_id
    LEFT JOIN subjects sub ON sub.id = asess.subject_id
    JOIN faculty f ON f.id = asess.faculty_id
    JOIN users uf ON uf.id = f.user_id
    JOIN users um ON um.id = asess.marked_by_user_id
    LEFT JOIN attendance_records ar ON ar.session_id = asess.id
    WHERE asess.id = ?
    GROUP BY asess.id
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  return rows[0] || null;
}

/**
 * Check if session already exists for this slot and subgroup.
 *
 * @param {number|string} attendanceSlotId
 * @param {string} subGroup
 * @param {object} [connection]
 * @returns {Promise<object|null>}
 */
async function findBySlotAndSubgroup(attendanceSlotId, subGroup, connection = null) {
  const sql = `
    SELECT id, attendance_slot_id, sub_group, faculty_id, subject_id, marked_by_user_id
    FROM attendance_sessions
    WHERE attendance_slot_id = ? AND sub_group = ?
    LIMIT 1;
  `;
  const executor = connection ? connection.query.bind(connection) : query;
  const [rows] = await executor(sql, [attendanceSlotId, subGroup]);
  return rows[0] || null;
}

/**
 * Create a new attendance session.
 *
 * @param {object} data
 * @param {object} [connection]
 * @returns {Promise<number>} Inserted session ID.
 */
async function createSession({
  attendanceSlotId,
  academicYearId,
  semesterId,
  sectionId,
  facultySubjectAllocationId = null,
  subjectId = null,
  facultyId,
  timetableSlotId = null,
  subGroup = 'ALL',
  topicCovered = null,
  markedByUserId
}, connection = null) {
  const sql = `
    INSERT INTO attendance_sessions (
      attendance_slot_id, academic_year_id, semester_id, section_id,
      faculty_subject_allocation_id, subject_id, faculty_id, timetable_slot_id,
      sub_group, topic_covered, marked_by_user_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
  `;
  const executor = connection ? connection.query.bind(connection) : query;
  const [result] = await executor(sql, [
    attendanceSlotId,
    academicYearId,
    semesterId,
    sectionId,
    facultySubjectAllocationId || null,
    subjectId || null,
    facultyId,
    timetableSlotId || null,
    subGroup.trim(),
    topicCovered ? topicCovered.trim() : null,
    markedByUserId
  ]);
  return result.insertId;
}

/**
 * Update topic covered in a session.
 *
 * @param {number|string} id
 * @param {string} topicCovered
 */
async function updateTopic(id, topicCovered) {
  const sql = `UPDATE attendance_sessions SET topic_covered = ? WHERE id = ?;`;
  await query(sql, [topicCovered ? topicCovered.trim() : null, id]);
}

/**
 * Delete an attendance session.
 *
 * @param {number|string} id
 * @param {object} [connection]
 */
async function deleteSession(id, connection = null) {
  const sql = `DELETE FROM attendance_sessions WHERE id = ?;`;
  const executor = connection ? connection.query.bind(connection) : query;
  await executor(sql, [id]);
}

module.exports = {
  findAll,
  findById,
  findBySlotAndSubgroup,
  createSession,
  updateTopic,
  deleteSession
};

