/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Academic Year & Semester Data Access Repository
 */

const { query, withTransaction } = require('../config/database');

/**
 * List all academic years.
 *
 * @returns {Promise<Array<object>>}
 */
async function findAllAcademicYears() {
  const sql = `
    SELECT 
      id,
      code,
      start_date,
      end_date,
      is_current,
      created_at,
      (SELECT COUNT(*) FROM semesters s WHERE s.academic_year_id = academic_years.id) AS semester_count
    FROM academic_years
    ORDER BY start_date DESC;
  `;
  const [rows] = await query(sql);
  return rows;
}

/**
 * Find academic year by ID.
 *
 * @param {number|string} id
 * @returns {Promise<object|null>}
 */
async function findAcademicYearById(id) {
  const sql = `
    SELECT id, code, start_date, end_date, is_current, created_at
    FROM academic_years
    WHERE id = ?
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  return rows[0] || null;
}

/**
 * Find academic year by unique code.
 *
 * @param {string} code
 * @returns {Promise<object|null>}
 */
async function findAcademicYearByCode(code) {
  const sql = `
    SELECT id, code, start_date, end_date, is_current
    FROM academic_years
    WHERE code = ?
    LIMIT 1;
  `;
  const [rows] = await query(sql, [code.trim()]);
  return rows[0] || null;
}

/**
 * Create a new academic calendar year.
 *
 * @param {object} params
 * @returns {Promise<number>} Inserted academic year ID.
 */
async function createAcademicYear({ code, startDate, endDate, isCurrent = false }) {
  if (isCurrent) {
    return await withTransaction(async (conn) => {
      await conn.query(`UPDATE academic_years SET is_current = FALSE WHERE is_current = TRUE;`);
      const [result] = await conn.query(
        `INSERT INTO academic_years (code, start_date, end_date, is_current) VALUES (?, ?, ?, TRUE);`,
        [code.trim(), startDate, endDate]
      );
      return result.insertId;
    });
  } else {
    const [result] = await query(
      `INSERT INTO academic_years (code, start_date, end_date, is_current) VALUES (?, ?, ?, FALSE);`,
      [code.trim(), startDate, endDate]
    );
    return result.insertId;
  }
}

/**
 * Set an academic year as the active institutional year (singleton switch).
 *
 * @param {number|string} id
 */
async function setCurrentAcademicYear(id) {
  await withTransaction(async (conn) => {
    await conn.query(`UPDATE academic_years SET is_current = FALSE WHERE is_current = TRUE;`);
    await conn.query(`UPDATE academic_years SET is_current = TRUE WHERE id = ?;`, [id]);
  });
}

/**
 * Get current active academic year.
 *
 * @returns {Promise<object|null>}
 */
async function getCurrentAcademicYear() {
  const sql = `
    SELECT id, code, start_date, end_date, is_current
    FROM academic_years
    WHERE is_current = TRUE
    LIMIT 1;
  `;
  const [rows] = await query(sql);
  return rows[0] || null;
}

/**
 * List semesters with optional filters.
 *
 * @param {object} [filters]
 * @param {number|string} [filters.academicYearId]
 * @param {number|string} [filters.courseId]
 * @param {'UPCOMING'|'ACTIVE'|'COMPLETED'} [filters.status]
 * @returns {Promise<Array<object>>}
 */
async function findSemesters({ academicYearId = null, courseId = null, status = null } = {}) {
  let sql = `
    SELECT 
      s.id,
      s.academic_year_id,
      ay.code AS academic_year_code,
      s.course_id,
      c.code AS course_code,
      c.name AS course_name,
      s.semester_number,
      s.type,
      s.start_date,
      s.end_date,
      s.status,
      s.created_at,
      (SELECT COUNT(*) FROM subjects sub WHERE sub.course_id = s.course_id AND sub.semester_number = s.semester_number AND sub.deleted_at IS NULL) AS subject_count
    FROM semesters s
    JOIN academic_years ay ON ay.id = s.academic_year_id
    JOIN courses c ON c.id = s.course_id
    WHERE 1=1
  `;
  const params = [];

  if (academicYearId) {
    sql += ` AND s.academic_year_id = ?`;
    params.push(academicYearId);
  }
  if (courseId) {
    sql += ` AND s.course_id = ?`;
    params.push(courseId);
  }
  if (status) {
    sql += ` AND s.status = ?`;
    params.push(status);
  }

  sql += ` ORDER BY ay.start_date DESC, c.code ASC, s.semester_number ASC;`;
  const [rows] = await query(sql, params);
  return rows;
}

/**
 * Find semester by ID.
 *
 * @param {number|string} id
 * @returns {Promise<object|null>}
 */
async function findSemesterById(id) {
  const sql = `
    SELECT 
      s.id,
      s.academic_year_id,
      ay.code AS academic_year_code,
      s.course_id,
      c.code AS course_code,
      c.name AS course_name,
      s.semester_number,
      s.type,
      s.start_date,
      s.end_date,
      s.status,
      s.created_at
    FROM semesters s
    JOIN academic_years ay ON ay.id = s.academic_year_id
    JOIN courses c ON c.id = s.course_id
    WHERE s.id = ?
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  return rows[0] || null;
}

/**
 * Create a new semester term.
 *
 * @param {object} semesterData
 * @returns {Promise<number>} Inserted semester ID.
 */
async function createSemester({ academicYearId, courseId, semesterNumber, type, startDate, endDate, status = 'UPCOMING' }) {
  const sql = `
    INSERT INTO semesters (academic_year_id, course_id, semester_number, type, start_date, end_date, status)
    VALUES (?, ?, ?, ?, ?, ?, ?);
  `;
  const [result] = await query(sql, [
    academicYearId,
    courseId,
    semesterNumber,
    type,
    startDate,
    endDate,
    status
  ]);
  return result.insertId;
}

/**
 * Transition semester status.
 *
 * @param {number|string} id
 * @param {'UPCOMING'|'ACTIVE'|'COMPLETED'} status
 */
async function updateSemesterStatus(id, status) {
  const sql = `UPDATE semesters SET status = ? WHERE id = ?;`;
  await query(sql, [status, id]);
}

module.exports = {
  findAllAcademicYears,
  findAcademicYearById,
  findAcademicYearByCode,
  createAcademicYear,
  setCurrentAcademicYear,
  getCurrentAcademicYear,
  findSemesters,
  findSemesterById,
  createSemester,
  updateSemesterStatus
};

