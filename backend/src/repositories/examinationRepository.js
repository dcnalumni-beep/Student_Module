/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Examination Master Series Data Access Repository
 */

const { query } = require('../config/database');

/**
 * List examination series with pagination and filters.
 *
 * @param {object} [options]
 * @returns {Promise<{ examinations: Array<object>, total: number }>}
 */
async function findAll({
  academicYearId = null,
  semesterId = null,
  type = null,
  status = null,
  page = 1,
  limit = 20
} = {}) {
  const whereClauses = ['e.deleted_at IS NULL'];
  const params = [];

  if (academicYearId) {
    whereClauses.push('e.academic_year_id = ?');
    params.push(academicYearId);
  }
  if (semesterId) {
    whereClauses.push('e.semester_id = ?');
    params.push(semesterId);
  }
  if (type) {
    whereClauses.push('e.type = ?');
    params.push(type);
  }
  if (status) {
    whereClauses.push('e.status = ?');
    params.push(status);
  }

  const whereSql = `WHERE ${whereClauses.join(' AND ')}`;

  // 1. Total count
  const countSql = `SELECT COUNT(*) AS total FROM examinations e ${whereSql};`;
  const [countRows] = await query(countSql, params);
  const total = countRows[0].total;

  // 2. Paginated rows
  const offset = (Math.max(1, page) - 1) * Math.max(1, limit);
  const dataSql = `
    SELECT 
      e.id,
      e.academic_year_id,
      ay.code AS academic_year_code,
      e.semester_id,
      sem.semester_number,
      sem.type AS semester_type,
      e.name,
      e.type,
      e.start_date,
      e.end_date,
      e.status,
      e.created_at,
      e.updated_at,
      (SELECT COUNT(*) FROM examination_schedules es WHERE es.examination_id = e.id) AS total_papers
    FROM examinations e
    JOIN academic_years ay ON ay.id = e.academic_year_id
    JOIN semesters sem ON sem.id = e.semester_id
    ${whereSql}
    ORDER BY e.start_date DESC, e.id DESC
    LIMIT ? OFFSET ?;
  `;

  const [examinations] = await query(dataSql, [...params, limit, offset]);

  return { examinations, total };
}

/**
 * Find examination series by primary key ID.
 *
 * @param {number|string} id
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  const sql = `
    SELECT 
      e.id,
      e.academic_year_id,
      ay.code AS academic_year_code,
      e.semester_id,
      sem.semester_number,
      sem.type AS semester_type,
      e.name,
      e.type,
      e.start_date,
      e.end_date,
      e.status,
      e.created_at,
      e.updated_at,
      (SELECT COUNT(*) FROM examination_schedules es WHERE es.examination_id = e.id) AS total_papers
    FROM examinations e
    JOIN academic_years ay ON ay.id = e.academic_year_id
    JOIN semesters sem ON sem.id = e.semester_id
    WHERE e.id = ? AND e.deleted_at IS NULL
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  return rows[0] || null;
}

/**
 * Create a new examination series.
 *
 * @param {object} params
 * @returns {Promise<number>} Inserted examination ID.
 */
async function create({
  academicYearId,
  semesterId,
  name,
  type,
  startDate,
  endDate,
  status = 'SCHEDULED'
}) {
  const sql = `
    INSERT INTO examinations (
      academic_year_id, semester_id, name, type, start_date, end_date, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?);
  `;
  const [result] = await query(sql, [
    academicYearId,
    semesterId,
    name.trim(),
    type,
    startDate,
    endDate,
    status
  ]);
  return result.insertId;
}

/**
 * Update an existing examination series.
 *
 * @param {number|string} id
 * @param {object} updates
 */
async function update(id, updates) {
  const fields = [];
  const params = [];

  const allowedFields = {
    name: 'name',
    type: 'type',
    startDate: 'start_date',
    endDate: 'end_date',
    status: 'status'
  };

  for (const [key, col] of Object.entries(allowedFields)) {
    if (updates[key] !== undefined) {
      fields.push(`${col} = ?`);
      if (typeof updates[key] === 'string') {
        params.push(updates[key].trim());
      } else {
        params.push(updates[key]);
      }
    }
  }

  if (fields.length === 0) return;

  const sql = `UPDATE examinations SET ${fields.join(', ')} WHERE id = ? AND deleted_at IS NULL;`;
  params.push(id);
  await query(sql, params);
}

/**
 * Update examination status.
 *
 * @param {number|string} id
 * @param {string} status
 */
async function updateStatus(id, status) {
  const sql = `UPDATE examinations SET status = ? WHERE id = ? AND deleted_at IS NULL;`;
  await query(sql, [status, id]);
}

/**
 * Soft-delete an examination.
 *
 * @param {number|string} id
 */
async function softDelete(id) {
  const sql = `UPDATE examinations SET deleted_at = CURRENT_TIMESTAMP WHERE id = ?;`;
  await query(sql, [id]);
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  updateStatus,
  softDelete
};

