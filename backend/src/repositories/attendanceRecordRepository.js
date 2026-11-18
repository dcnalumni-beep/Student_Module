/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Attendance Records & Aggregate Analytics Data Access Repository
 */

const { query } = require('../config/database');

/**
 * Bulk insert student attendance records for a session.
 *
 * @param {number|string} sessionId
 * @param {Array<{ studentId: number|string, status: string, remarks?: string }>} records
 * @param {object} [connection]
 */
async function createBulk(sessionId, records, connection = null) {
  if (!records || records.length === 0) return;

  const valuePlaceholders = [];
  const params = [];

  for (const rec of records) {
    valuePlaceholders.push('(?, ?, ?, ?)');
    params.push(
      sessionId,
      rec.studentId,
      rec.status,
      rec.remarks ? rec.remarks.trim() : null
    );
  }

  const sql = `
    INSERT INTO attendance_records (session_id, student_id, status, remarks)
    VALUES ${valuePlaceholders.join(', ')}
    ON DUPLICATE KEY UPDATE
      status = VALUES(status),
      remarks = VALUES(remarks);
  `;

  const executor = connection ? connection.query.bind(connection) : query;
  await executor(sql, params);
}

/**
 * Update an individual student attendance record.
 *
 * @param {number|string} id
 * @param {object} updates
 */
async function updateRecord(id, { status, remarks }) {
  const fields = [];
  const params = [];

  if (status !== undefined) {
    fields.push('status = ?');
    params.push(status);
  }
  if (remarks !== undefined) {
    fields.push('remarks = ?');
    params.push(remarks ? remarks.trim() : null);
  }

  if (fields.length === 0) return;

  const sql = `UPDATE attendance_records SET ${fields.join(', ')} WHERE id = ?;`;
  params.push(id);
  await query(sql, params);
}

/**
 * Find record by ID.
 *
 * @param {number|string} id
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  const sql = `
    SELECT 
      ar.id,
      ar.session_id,
      ar.student_id,
      s.registration_number,
      u.first_name,
      u.last_name,
      u.email,
      ar.status,
      ar.remarks,
      ar.created_at,
      ar.updated_at
    FROM attendance_records ar
    JOIN students s ON s.id = ar.student_id
    JOIN users u ON u.id = s.user_id
    WHERE ar.id = ?
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  return rows[0] || null;
}

/**
 * Find all attendance records for a session with student demographic joins.
 *
 * @param {number|string} sessionId
 * @returns {Promise<Array<object>>}
 */
async function findRecordsBySessionId(sessionId) {
  const sql = `
    SELECT 
      ar.id,
      ar.session_id,
      ar.student_id,
      s.registration_number,
      u.first_name,
      u.last_name,
      u.email,
      ar.status,
      ar.remarks,
      ar.created_at,
      ar.updated_at
    FROM attendance_records ar
    JOIN students s ON s.id = ar.student_id
    JOIN users u ON u.id = s.user_id
    WHERE ar.session_id = ?
    ORDER BY s.registration_number ASC;
  `;
  const [rows] = await query(sql, [sessionId]);
  return rows;
}

/**
 * Calculate student attendance metrics: overall and subject-wise breakdown.
 *
 * @param {number|string} studentId
 * @param {number|string} [semesterId]
 * @returns {Promise<{ overall: object, subjectBreakdown: Array<object> }>}
 */
async function getStudentAttendanceSummary(studentId, semesterId = null) {
  let whereSemester = '';
  const params = [studentId];

  if (semesterId) {
    whereSemester = 'AND asess.semester_id = ?';
    params.push(semesterId);
  }

  // 1. Subject-wise breakdown
  const subjectSql = `
    SELECT 
      asess.subject_id,
      sub.code AS subject_code,
      sub.name AS subject_name,
      sub.credits AS subject_credits,
      sub.type AS subject_type,
      COUNT(ar.id) AS total_classes,
      SUM(CASE WHEN ar.status IN ('PRESENT', 'LATE', 'EXCUSED') THEN 1 ELSE 0 END) AS attended_classes,
      SUM(CASE WHEN ar.status = 'ABSENT' THEN 1 ELSE 0 END) AS absent_classes,
      ROUND(
        (SUM(CASE WHEN ar.status IN ('PRESENT', 'LATE', 'EXCUSED') THEN 1 ELSE 0 END) * 100.0) / 
        NULLIF(COUNT(ar.id), 0), 1
      ) AS attendance_percentage,
      CASE 
        WHEN (SUM(CASE WHEN ar.status IN ('PRESENT', 'LATE', 'EXCUSED') THEN 1 ELSE 0 END) * 100.0) / NULLIF(COUNT(ar.id), 0) < 75.0 
        THEN TRUE 
        ELSE FALSE 
      END AS is_shortage
    FROM attendance_records ar
    JOIN attendance_sessions asess ON asess.id = ar.session_id
    LEFT JOIN subjects sub ON sub.id = asess.subject_id
    WHERE ar.student_id = ? ${whereSemester}
    GROUP BY asess.subject_id, sub.code, sub.name, sub.credits, sub.type
    ORDER BY sub.code ASC;
  `;
  const [subjectRows] = await query(subjectSql, params);

  // 2. Overall cumulative aggregation
  const overallSql = `
    SELECT 
      COUNT(ar.id) AS total_classes,
      SUM(CASE WHEN ar.status IN ('PRESENT', 'LATE', 'EXCUSED') THEN 1 ELSE 0 END) AS attended_classes,
      SUM(CASE WHEN ar.status = 'ABSENT' THEN 1 ELSE 0 END) AS absent_classes,
      ROUND(
        (SUM(CASE WHEN ar.status IN ('PRESENT', 'LATE', 'EXCUSED') THEN 1 ELSE 0 END) * 100.0) / 
        NULLIF(COUNT(ar.id), 0), 1
      ) AS cumulative_percentage,
      CASE 
        WHEN (SUM(CASE WHEN ar.status IN ('PRESENT', 'LATE', 'EXCUSED') THEN 1 ELSE 0 END) * 100.0) / NULLIF(COUNT(ar.id), 0) < 75.0 
        THEN TRUE 
        ELSE FALSE 
      END AS is_shortage
    FROM attendance_records ar
    JOIN attendance_sessions asess ON asess.id = ar.session_id
    WHERE ar.student_id = ? ${whereSemester};
  `;
  const [overallRows] = await query(overallSql, params);
  const overall = overallRows[0] || {
    total_classes: 0,
    attended_classes: 0,
    absent_classes: 0,
    cumulative_percentage: 0.0,
    is_shortage: false
  };

  return {
    overall: {
      totalClasses: Number(overall.total_classes || 0),
      attendedClasses: Number(overall.attended_classes || 0),
      absentClasses: Number(overall.absent_classes || 0),
      cumulativePercentage: parseFloat(overall.cumulative_percentage || 0),
      isShortage: Boolean(overall.is_shortage)
    },
    subjectBreakdown: subjectRows.map(row => ({
      subjectId: row.subject_id,
      subjectCode: row.subject_code,
      subjectName: row.subject_name,
      credits: row.subject_credits,
      type: row.subject_type,
      totalClasses: Number(row.total_classes || 0),
      attendedClasses: Number(row.attended_classes || 0),
      absentClasses: Number(row.absent_classes || 0),
      attendancePercentage: parseFloat(row.attendance_percentage || 0),
      isShortage: Boolean(row.is_shortage)
    }))
  };
}

/**
 * Calculate section attendance roster for a semester (and optional subject).
 *
 * @param {number|string} sectionId
 * @param {number|string} semesterId
 * @param {number|string} [subjectId]
 * @returns {Promise<Array<object>>}
 */
async function getSectionAttendanceSummary(sectionId, semesterId, subjectId = null) {
  let whereSubject = '';
  const params = [sectionId, semesterId];

  if (subjectId) {
    whereSubject = 'AND asess.subject_id = ?';
    params.push(subjectId);
  }

  const sql = `
    SELECT 
      s.id AS student_id,
      s.registration_number,
      CONCAT(u.first_name, ' ', u.last_name) AS student_name,
      u.email,
      COUNT(ar.id) AS total_classes,
      SUM(CASE WHEN ar.status IN ('PRESENT', 'LATE', 'EXCUSED') THEN 1 ELSE 0 END) AS attended_classes,
      SUM(CASE WHEN ar.status = 'ABSENT' THEN 1 ELSE 0 END) AS absent_classes,
      ROUND(
        (SUM(CASE WHEN ar.status IN ('PRESENT', 'LATE', 'EXCUSED') THEN 1 ELSE 0 END) * 100.0) / 
        NULLIF(COUNT(ar.id), 0), 1
      ) AS attendance_percentage,
      CASE 
        WHEN (SUM(CASE WHEN ar.status IN ('PRESENT', 'LATE', 'EXCUSED') THEN 1 ELSE 0 END) * 100.0) / NULLIF(COUNT(ar.id), 0) < 75.0 
        THEN TRUE 
        ELSE FALSE 
      END AS is_shortage
    FROM students s
    JOIN users u ON u.id = s.user_id
    JOIN student_semester_enrollments sse ON sse.student_id = s.id
    LEFT JOIN attendance_sessions asess ON asess.section_id = sse.section_id AND asess.semester_id = sse.semester_id ${whereSubject}
    LEFT JOIN attendance_records ar ON ar.session_id = asess.id AND ar.student_id = s.id
    WHERE sse.section_id = ? AND sse.semester_id = ? AND s.deleted_at IS NULL
    GROUP BY s.id, s.registration_number, u.first_name, u.last_name, u.email
    ORDER BY s.registration_number ASC;
  `;
  const [rows] = await query(sql, params);
  return rows.map(r => ({
    studentId: r.student_id,
    registrationNumber: r.registration_number,
    studentName: r.student_name,
    email: r.email,
    totalClasses: Number(r.total_classes || 0),
    attendedClasses: Number(r.attended_classes || 0),
    absentClasses: Number(r.absent_classes || 0),
    attendancePercentage: parseFloat(r.attendance_percentage || 0),
    isShortage: Boolean(r.is_shortage)
  }));
}

/**
 * Audit attendance shortage: find all students below a given threshold.
 *
 * @param {number|string} sectionId
 * @param {number|string} semesterId
 * @param {number} [threshold=75]
 * @returns {Promise<Array<object>>}
 */
async function getShortageAudit(sectionId, semesterId, threshold = 75) {
  const summary = await getSectionAttendanceSummary(sectionId, semesterId);
  return summary.filter(s => s.totalClasses > 0 && s.attendancePercentage < threshold);
}

module.exports = {
  createBulk,
  updateRecord,
  findById,
  findRecordsBySessionId,
  getStudentAttendanceSummary,
  getSectionAttendanceSummary,
  getShortageAudit
};

