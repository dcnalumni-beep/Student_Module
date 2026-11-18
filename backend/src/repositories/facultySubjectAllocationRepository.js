/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Faculty Subject Teaching Allocation Data Access Repository
 */

const { query } = require('../config/database');

/**
 * List faculty teaching allocations with comprehensive entity joins.
 *
 * @param {object} [options]
 * @returns {Promise<{ allocations: Array<object>, total: number }>}
 */
async function findAll({
  facultyId = null,
  subjectId = null,
  semesterId = null,
  sectionId = null,
  departmentId = null,
  courseId = null,
  page = 1,
  limit = 20
} = {}) {
  const whereClauses = ['sub.deleted_at IS NULL'];
  const params = [];

  if (facultyId) {
    whereClauses.push('fsa.faculty_id = ?');
    params.push(facultyId);
  }
  if (subjectId) {
    whereClauses.push('fsa.subject_id = ?');
    params.push(subjectId);
  }
  if (semesterId) {
    whereClauses.push('fsa.semester_id = ?');
    params.push(semesterId);
  }
  if (sectionId) {
    whereClauses.push('fsa.section_id = ?');
    params.push(sectionId);
  }
  if (departmentId) {
    whereClauses.push('sub.department_id = ?');
    params.push(departmentId);
  }
  if (courseId) {
    whereClauses.push('sub.course_id = ?');
    params.push(courseId);
  }

  const whereSql = `WHERE ${whereClauses.join(' AND ')}`;

  // 1. Total count
  const countSql = `
    SELECT COUNT(*) AS total
    FROM faculty_subject_allocations fsa
    JOIN faculty f ON f.id = fsa.faculty_id
    JOIN subjects sub ON sub.id = fsa.subject_id
    JOIN semesters sem ON sem.id = fsa.semester_id
    JOIN sections sec ON sec.id = fsa.section_id
    ${whereSql};
  `;
  const [countRows] = await query(countSql, params);
  const total = countRows[0].total;

  // 2. Paginated rows
  const offset = (Math.max(1, page) - 1) * Math.max(1, limit);
  const dataSql = `
    SELECT 
      fsa.id,
      fsa.faculty_id,
      f.employee_id,
      u.first_name AS faculty_first_name,
      u.last_name AS faculty_last_name,
      u.email AS faculty_email,
      f.designation AS faculty_designation,
      fsa.subject_id,
      sub.code AS subject_code,
      sub.name AS subject_name,
      sub.credits AS subject_credits,
      sub.type AS subject_type,
      sub.semester_number,
      fsa.semester_id,
      sem.semester_number,
      sem.type AS semester_type,
      sem.status AS semester_status,
      ay.code AS academic_year_code,
      fsa.section_id,
      sec.name AS section_name,
      sec.batch_id,
      b.name AS batch_name,
      c.id AS course_id,
      c.code AS course_code,
      c.name AS course_name,
      d.id AS department_id,
      d.code AS department_code,
      d.name AS department_name,
      fsa.is_coordinator,
      fsa.created_at
    FROM faculty_subject_allocations fsa
    JOIN faculty f ON f.id = fsa.faculty_id
    JOIN users u ON u.id = f.user_id
    JOIN subjects sub ON sub.id = fsa.subject_id
    JOIN semesters sem ON sem.id = fsa.semester_id
    JOIN academic_years ay ON ay.id = sem.academic_year_id
    JOIN sections sec ON sec.id = fsa.section_id
    JOIN batches b ON b.id = sec.batch_id
    JOIN courses c ON c.id = b.course_id
    JOIN departments d ON d.id = sub.department_id
    ${whereSql}
    ORDER BY ay.start_date DESC, sem.semester_number ASC, sub.code ASC, sec.name ASC
    LIMIT ? OFFSET ?;
  `;

  const [allocations] = await query(dataSql, [...params, limit, offset]);

  return { allocations, total };
}

/**
 * Find teaching allocation by primary key ID.
 *
 * @param {number|string} id
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  const sql = `
    SELECT 
      fsa.id,
      fsa.faculty_id,
      f.employee_id,
      u.first_name AS faculty_first_name,
      u.last_name AS faculty_last_name,
      u.email AS faculty_email,
      f.designation AS faculty_designation,
      fsa.subject_id,
      sub.code AS subject_code,
      sub.name AS subject_name,
      sub.credits AS subject_credits,
      sub.type AS subject_type,
      sub.semester_number,
      fsa.semester_id,
      sem.semester_number,
      sem.type AS semester_type,
      sem.status AS semester_status,
      ay.code AS academic_year_code,
      fsa.section_id,
      sec.name AS section_name,
      sec.batch_id,
      b.name AS batch_name,
      c.id AS course_id,
      c.code AS course_code,
      c.name AS course_name,
      d.id AS department_id,
      d.code AS department_code,
      d.name AS department_name,
      fsa.is_coordinator,
      fsa.created_at
    FROM faculty_subject_allocations fsa
    JOIN faculty f ON f.id = fsa.faculty_id
    JOIN users u ON u.id = f.user_id
    JOIN subjects sub ON sub.id = fsa.subject_id
    JOIN semesters sem ON sem.id = fsa.semester_id
    JOIN academic_years ay ON ay.id = sem.academic_year_id
    JOIN sections sec ON sec.id = fsa.section_id
    JOIN batches b ON b.id = sec.batch_id
    JOIN courses c ON c.id = b.course_id
    JOIN departments d ON d.id = sub.department_id
    WHERE fsa.id = ?
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  return rows[0] || null;
}

/**
 * Find allocation by unique composite key.
 *
 * @param {number|string} facultyId
 * @param {number|string} subjectId
 * @param {number|string} semesterId
 * @param {number|string} sectionId
 * @returns {Promise<object|null>}
 */
async function findByCompositeKey(facultyId, subjectId, semesterId, sectionId) {
  const sql = `
    SELECT id, faculty_id, subject_id, semester_id, section_id, is_coordinator, created_at
    FROM faculty_subject_allocations
    WHERE faculty_id = ? AND subject_id = ? AND semester_id = ? AND section_id = ?
    LIMIT 1;
  `;
  const [rows] = await query(sql, [facultyId, subjectId, semesterId, sectionId]);
  return rows[0] || null;
}

/**
 * Find all teaching allocations for a faculty member in a specific semester.
 *
 * @param {number|string} facultyId
 * @param {number|string} [semesterId]
 * @returns {Promise<Array<object>>}
 */
async function findAllByFaculty(facultyId, semesterId = null) {
  let sql = `
    SELECT 
      fsa.id,
      fsa.subject_id,
      sub.code AS subject_code,
      sub.name AS subject_name,
      sub.credits AS subject_credits,
      sub.type AS subject_type,
      fsa.semester_id,
      sem.semester_number,
      sem.type AS semester_type,
      fsa.section_id,
      sec.name AS section_name,
      fsa.is_coordinator
    FROM faculty_subject_allocations fsa
    JOIN subjects sub ON sub.id = fsa.subject_id
    JOIN semesters sem ON sem.id = fsa.semester_id
    JOIN sections sec ON sec.id = fsa.section_id
    WHERE fsa.faculty_id = ? AND sub.deleted_at IS NULL
  `;
  const params = [facultyId];

  if (semesterId) {
    sql += ' AND fsa.semester_id = ?';
    params.push(semesterId);
  }

  sql += ' ORDER BY sub.code ASC, sec.name ASC;';
  const [rows] = await query(sql, params);
  return rows;
}

/**
 * Create a new faculty subject teaching allocation.
 *
 * @param {object} params
 * @returns {Promise<number>} Inserted allocation ID.
 */
async function create({ facultyId, subjectId, semesterId, sectionId, isCoordinator = false }) {
  const sql = `
    INSERT INTO faculty_subject_allocations (
      faculty_id, subject_id, semester_id, section_id, is_coordinator
    ) VALUES (?, ?, ?, ?, ?);
  `;
  const [result] = await query(sql, [
    facultyId,
    subjectId,
    semesterId,
    sectionId,
    Boolean(isCoordinator)
  ]);
  return result.insertId;
}

/**
 * Update teaching allocation flags (e.g. is_coordinator).
 *
 * @param {number|string} id
 * @param {object} updates
 */
async function update(id, updates) {
  const fields = [];
  const params = [];

  if (updates.isCoordinator !== undefined) {
    fields.push('is_coordinator = ?');
    params.push(Boolean(updates.isCoordinator));
  }

  if (fields.length === 0) return;

  const sql = `UPDATE faculty_subject_allocations SET ${fields.join(', ')} WHERE id = ?;`;
  params.push(id);
  await query(sql, params);
}

/**
 * Delete a teaching allocation by ID.
 *
 * @param {number|string} id
 */
async function deleteById(id) {
  const sql = `DELETE FROM faculty_subject_allocations WHERE id = ?;`;
  await query(sql, [id]);
}

/**
 * Calculate the teaching workload metrics for a faculty member in a given semester.
 *
 * @param {number|string} facultyId
 * @param {number|string} semesterId
 * @returns {Promise<{ assignedSectionsCount: number, distinctSubjectsCount: number, totalWeeklyCredits: number }>}
 */
async function getTeachingWorkload(facultyId, semesterId) {
  const sql = `
    SELECT 
      COUNT(fsa.id) AS assigned_sections_count,
      COUNT(DISTINCT fsa.subject_id) AS distinct_subjects_count,
      COALESCE(SUM(sub.credits), 0) AS total_weekly_credits
    FROM faculty_subject_allocations fsa
    JOIN subjects sub ON sub.id = fsa.subject_id
    WHERE fsa.faculty_id = ? AND fsa.semester_id = ? AND sub.deleted_at IS NULL;
  `;
  const [rows] = await query(sql, [facultyId, semesterId]);
  const row = rows[0] || {};
  return {
    assignedSectionsCount: Number(row.assigned_sections_count || 0),
    distinctSubjectsCount: Number(row.distinct_subjects_count || 0),
    totalWeeklyCredits: parseFloat(row.total_weekly_credits || 0)
  };
}

module.exports = {
  findAll,
  findById,
  findByCompositeKey,
  findAllByFaculty,
  create,
  update,
  deleteById,
  getTeachingWorkload
};
