/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Fee Structure Repository
 *
 * Direct database access layer for institutional fee schedules (`fee_structures`).
 */

const { query } = require('../config/database');

/**
 * Insert a new fee structure record.
 *
 * @param {object} data
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<number>} Inserted ID.
 */
async function create(data, client = null) {
  const sql = `
    INSERT INTO fee_structures (
      course_id,
      academic_year_id,
      semester_id,
      fee_period_type,
      quota_category,
      tuition_fee,
      laboratory_fee,
      library_fee,
      development_fee,
      examination_fee,
      other_charges,
      total_fee
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
  `;
  const params = [
    data.courseId,
    data.academicYearId,
    data.semesterId || null,
    data.feePeriodType,
    data.quotaCategory || 'GENERAL',
    data.tuitionFee || 0,
    data.laboratoryFee || 0,
    data.libraryFee || 0,
    data.developmentFee || 0,
    data.examinationFee || 0,
    data.otherCharges || 0,
    data.totalFee
  ];

  const executor = client ? client.query.bind(client) : query;
  const [result] = await executor(sql, params);
  return result.insertId;
}

/**
 * Retrieve fee structure by primary key ID.
 *
 * @param {number|string} id
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  const sql = `
    SELECT 
      fs.id,
      fs.course_id,
      c.code AS course_code,
      c.name AS course_name,
      fs.academic_year_id,
      ay.code AS academic_year_code,
      fs.semester_id,
      s.semester_number,
      fs.fee_period_type,
      fs.quota_category,
      fs.tuition_fee,
      fs.laboratory_fee,
      fs.library_fee,
      fs.development_fee,
      fs.examination_fee,
      fs.other_charges,
      fs.total_fee,
      fs.created_at,
      fs.updated_at
    FROM fee_structures fs
    JOIN courses c ON c.id = fs.course_id
    JOIN academic_years ay ON ay.id = fs.academic_year_id
    LEFT JOIN semesters s ON s.id = fs.semester_id
    WHERE fs.id = ?
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  return rows[0] || null;
}

/**
 * Check if a fee structure already exists for a unique scope.
 *
 * @param {object} scope
 * @returns {Promise<object|null>}
 */
async function findByScope({ courseId, academicYearId, semesterId = null, quotaCategory = 'GENERAL', feePeriodType }) {
  const sql = `
    SELECT id, total_fee
    FROM fee_structures
    WHERE course_id = ?
      AND academic_year_id = ?
      AND fee_term_key = ?
      AND quota_category = ?
      AND fee_period_type = ?
    LIMIT 1;
  `;
  const termKey = semesterId || 0;
  const [rows] = await query(sql, [courseId, academicYearId, termKey, quotaCategory, feePeriodType]);
  return rows[0] || null;
}

/**
 * List fee structures with optional filters and pagination.
 *
 * @param {object} filter
 * @returns {Promise<{items: Array<object>, total: number, page: number, limit: number}>}
 */
async function list({
  courseId,
  academicYearId,
  semesterId,
  quotaCategory,
  feePeriodType,
  page = 1,
  limit = 20
} = {}) {
  const whereClauses = [];
  const params = [];

  if (courseId) {
    whereClauses.push('fs.course_id = ?');
    params.push(courseId);
  }
  if (academicYearId) {
    whereClauses.push('fs.academic_year_id = ?');
    params.push(academicYearId);
  }
  if (semesterId) {
    whereClauses.push('fs.semester_id = ?');
    params.push(semesterId);
  }
  if (quotaCategory) {
    whereClauses.push('fs.quota_category = ?');
    params.push(quotaCategory);
  }
  if (feePeriodType) {
    whereClauses.push('fs.fee_period_type = ?');
    params.push(feePeriodType);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  const countSql = `SELECT COUNT(*) AS total FROM fee_structures fs ${whereSql};`;
  const [countRows] = await query(countSql, params);
  const total = countRows[0].total;

  const offset = (Math.max(1, page) - 1) * Math.max(1, limit);
  const dataSql = `
    SELECT 
      fs.id,
      fs.course_id,
      c.code AS course_code,
      c.name AS course_name,
      fs.academic_year_id,
      ay.code AS academic_year_code,
      fs.semester_id,
      s.semester_number,
      fs.fee_period_type,
      fs.quota_category,
      fs.tuition_fee,
      fs.laboratory_fee,
      fs.library_fee,
      fs.development_fee,
      fs.examination_fee,
      fs.other_charges,
      fs.total_fee,
      fs.created_at,
      fs.updated_at
    FROM fee_structures fs
    JOIN courses c ON c.id = fs.course_id
    JOIN academic_years ay ON ay.id = fs.academic_year_id
    LEFT JOIN semesters s ON s.id = fs.semester_id
    ${whereSql}
    ORDER BY fs.id DESC
    LIMIT ? OFFSET ?;
  `;
  const [rows] = await query(dataSql, [...params, Math.max(1, limit), offset]);

  return {
    items: rows,
    total,
    page: Math.max(1, page),
    limit: Math.max(1, limit)
  };
}

/**
 * Update fee amounts on an existing fee structure.
 *
 * @param {number|string} id
 * @param {object} data
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<boolean>}
 */
async function update(id, data, client = null) {
  const sql = `
    UPDATE fee_structures
    SET 
      tuition_fee = ?,
      laboratory_fee = ?,
      library_fee = ?,
      development_fee = ?,
      examination_fee = ?,
      other_charges = ?,
      total_fee = ?
    WHERE id = ?;
  `;
  const params = [
    data.tuitionFee,
    data.laboratoryFee,
    data.libraryFee,
    data.developmentFee,
    data.examinationFee,
    data.otherCharges,
    data.totalFee,
    id
  ];

  const executor = client ? client.query.bind(client) : query;
  const [result] = await executor(sql, params);
  return result.affectedRows > 0;
}

/**
 * Check if any student dues are linked to this fee structure.
 *
 * @param {number|string} id
 * @returns {Promise<boolean>}
 */
async function hasLinkedDues(id) {
  const sql = `SELECT COUNT(*) AS count FROM student_fee_dues WHERE fee_structure_id = ?;`;
  const [rows] = await query(sql, [id]);
  return rows[0].count > 0;
}

/**
 * Delete a fee structure.
 *
 * @param {number|string} id
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<boolean>}
 */
async function remove(id, client = null) {
  const sql = `DELETE FROM fee_structures WHERE id = ?;`;
  const executor = client ? client.query.bind(client) : query;
  const [result] = await executor(sql, [id]);
  return result.affectedRows > 0;
}

module.exports = {
  create,
  findById,
  findByScope,
  list,
  update,
  hasLinkedDues,
  remove
};

