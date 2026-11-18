/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Master Timetable Header Data Access Repository
 */

const { query, withTransaction } = require('../config/database');

/**
 * List timetables with entity joins, pagination, and filters.
 *
 * @param {object} [options]
 * @returns {Promise<{ timetables: Array<object>, total: number }>}
 */
async function findAll({
  academicYearId = null,
  semesterId = null,
  sectionId = null,
  status = null,
  page = 1,
  limit = 20
} = {}) {
  const whereClauses = [];
  const params = [];

  if (academicYearId) {
    whereClauses.push('tt.academic_year_id = ?');
    params.push(academicYearId);
  }
  if (semesterId) {
    whereClauses.push('tt.semester_id = ?');
    params.push(semesterId);
  }
  if (sectionId) {
    whereClauses.push('tt.section_id = ?');
    params.push(sectionId);
  }
  if (status) {
    whereClauses.push('tt.status = ?');
    params.push(status);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  // 1. Total count
  const countSql = `SELECT COUNT(*) AS total FROM timetables tt ${whereSql};`;
  const [countRows] = await query(countSql, params);
  const total = countRows[0].total;

  // 2. Paginated rows
  const offset = (Math.max(1, page) - 1) * Math.max(1, limit);
  const dataSql = `
    SELECT 
      tt.id,
      tt.academic_year_id,
      ay.code AS academic_year_code,
      tt.semester_id,
      sem.semester_number,
      sem.type AS semester_type,
      sem.status AS semester_status,
      tt.section_id,
      sec.name AS section_name,
      b.id AS batch_id,
      b.name AS batch_name,
      c.id AS course_id,
      c.code AS course_code,
      c.name AS course_name,
      d.id AS department_id,
      d.code AS department_code,
      d.name AS department_name,
      tt.version_code,
      tt.effective_from,
      tt.effective_to,
      tt.status,
      tt.created_by_user_id,
      CONCAT(uc.first_name, ' ', uc.last_name) AS created_by_name,
      tt.approved_by_user_id,
      CONCAT(ua.first_name, ' ', ua.last_name) AS approved_by_name,
      tt.created_at,
      tt.updated_at,
      (SELECT COUNT(*) FROM timetable_slots ts WHERE ts.timetable_id = tt.id) AS total_slots
    FROM timetables tt
    JOIN academic_years ay ON ay.id = tt.academic_year_id
    JOIN semesters sem ON sem.id = tt.semester_id
    JOIN sections sec ON sec.id = tt.section_id
    JOIN batches b ON b.id = sec.batch_id
    JOIN courses c ON c.id = b.course_id
    JOIN departments d ON d.id = c.department_id
    LEFT JOIN users uc ON uc.id = tt.created_by_user_id
    LEFT JOIN users ua ON ua.id = tt.approved_by_user_id
    ${whereSql}
    ORDER BY tt.effective_from DESC, tt.id DESC
    LIMIT ? OFFSET ?;
  `;

  const [timetables] = await query(dataSql, [...params, limit, offset]);

  return { timetables, total };
}

/**
 * Find timetable header by primary key ID.
 *
 * @param {number|string} id
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  const sql = `
    SELECT 
      tt.id,
      tt.academic_year_id,
      ay.code AS academic_year_code,
      tt.semester_id,
      sem.semester_number,
      sem.type AS semester_type,
      sem.status AS semester_status,
      tt.section_id,
      sec.name AS section_name,
      b.id AS batch_id,
      b.name AS batch_name,
      c.id AS course_id,
      c.code AS course_code,
      c.name AS course_name,
      d.id AS department_id,
      d.code AS department_code,
      d.name AS department_name,
      tt.version_code,
      tt.effective_from,
      tt.effective_to,
      tt.status,
      tt.created_by_user_id,
      CONCAT(uc.first_name, ' ', uc.last_name) AS created_by_name,
      tt.approved_by_user_id,
      CONCAT(ua.first_name, ' ', ua.last_name) AS approved_by_name,
      tt.created_at,
      tt.updated_at,
      (SELECT COUNT(*) FROM timetable_slots ts WHERE ts.timetable_id = tt.id) AS total_slots
    FROM timetables tt
    JOIN academic_years ay ON ay.id = tt.academic_year_id
    JOIN semesters sem ON sem.id = tt.semester_id
    JOIN sections sec ON sec.id = tt.section_id
    JOIN batches b ON b.id = sec.batch_id
    JOIN courses c ON c.id = b.course_id
    JOIN departments d ON d.id = c.department_id
    LEFT JOIN users uc ON uc.id = tt.created_by_user_id
    LEFT JOIN users ua ON ua.id = tt.approved_by_user_id
    WHERE tt.id = ?
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  return rows[0] || null;
}

/**
 * Find currently active timetable for a specific section and semester.
 *
 * @param {number|string} sectionId
 * @param {number|string} semesterId
 * @returns {Promise<object|null>}
 */
async function findActiveBySectionAndSemester(sectionId, semesterId) {
  const sql = `
    SELECT 
      tt.id,
      tt.academic_year_id,
      ay.code AS academic_year_code,
      tt.semester_id,
      sem.semester_number,
      sem.type AS semester_type,
      tt.section_id,
      sec.name AS section_name,
      tt.version_code,
      tt.effective_from,
      tt.effective_to,
      tt.status,
      tt.created_at
    FROM timetables tt
    JOIN academic_years ay ON ay.id = tt.academic_year_id
    JOIN semesters sem ON sem.id = tt.semester_id
    JOIN sections sec ON sec.id = tt.section_id
    WHERE tt.section_id = ? AND tt.semester_id = ? AND tt.status = 'ACTIVE'
    LIMIT 1;
  `;
  const [rows] = await query(sql, [sectionId, semesterId]);
  return rows[0] || null;
}

/**
 * Create a new master timetable header in DRAFT status.
 *
 * @param {object} params
 * @returns {Promise<number>} Inserted timetable ID.
 */
async function create({
  academicYearId,
  semesterId,
  sectionId,
  versionCode = 'v1.0',
  effectiveFrom,
  effectiveTo = null,
  createdByUserId = null
}) {
  const sql = `
    INSERT INTO timetables (
      academic_year_id, semester_id, section_id, version_code,
      effective_from, effective_to, status, created_by_user_id
    ) VALUES (?, ?, ?, ?, ?, ?, 'DRAFT', ?);
  `;
  const [result] = await query(sql, [
    academicYearId,
    semesterId,
    sectionId,
    versionCode.trim(),
    effectiveFrom,
    effectiveTo || null,
    createdByUserId || null
  ]);
  return result.insertId;
}

/**
 * Update an existing timetable header.
 *
 * @param {number|string} id
 * @param {object} updates
 */
async function update(id, updates) {
  const fields = [];
  const params = [];

  const allowedFields = {
    versionCode: 'version_code',
    effectiveFrom: 'effective_from',
    effectiveTo: 'effective_to',
    status: 'status',
    approvedByUserId: 'approved_by_user_id'
  };

  for (const [key, col] of Object.entries(allowedFields)) {
    if (updates[key] !== undefined) {
      fields.push(`${col} = ?`);
      params.push(updates[key]);
    }
  }

  if (fields.length === 0) return;

  const sql = `UPDATE timetables SET ${fields.join(', ')} WHERE id = ?;`;
  params.push(id);
  await query(sql, params);
}

/**
 * Activate a timetable in a managed transaction:
 * Any previously ACTIVE timetable for this section and semester is superseded.
 *
 * @param {number|string} id
 * @param {number|string} sectionId
 * @param {number|string} semesterId
 * @param {number|string} approvedByUserId
 */
async function activate(id, sectionId, semesterId, approvedByUserId) {
  return await withTransaction(async (conn) => {
    // 1. Mark existing ACTIVE timetables for this section and semester as SUPERSEDED
    await conn.query(
      `UPDATE timetables 
       SET status = 'SUPERSEDED', effective_to = CURRENT_DATE 
       WHERE section_id = ? AND semester_id = ? AND status = 'ACTIVE' AND id != ?;`,
      [sectionId, semesterId, id]
    );

    // 2. Activate the specified timetable
    await conn.query(
      `UPDATE timetables 
       SET status = 'ACTIVE', approved_by_user_id = ?, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ?;`,
      [approvedByUserId, id]
    );

    return true;
  });
}

/**
 * Delete a timetable by ID.
 *
 * @param {number|string} id
 */
async function deleteById(id) {
  const sql = `DELETE FROM timetables WHERE id = ?;`;
  await query(sql, [id]);
}

module.exports = {
  findAll,
  findById,
  findActiveBySectionAndSemester,
  create,
  update,
  activate,
  deleteById
};

