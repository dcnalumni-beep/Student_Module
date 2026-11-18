/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Batch & Section Data Access Repository
 */

const { query } = require('../config/database');

/**
 * List batches with course details and section counts.
 *
 * @param {object} [filters]
 * @param {number|string} [filters.courseId]
 * @returns {Promise<Array<object>>}
 */
async function findBatches({ courseId = null } = {}) {
  let sql = `
    SELECT 
      b.id,
      b.course_id,
      c.code AS course_code,
      c.name AS course_name,
      b.name,
      b.admission_year,
      b.graduation_year,
      b.current_semester_id,
      s.semester_number AS current_semester_number,
      b.created_at,
      (SELECT COUNT(*) FROM sections sec WHERE sec.batch_id = b.id) AS section_count,
      (SELECT COUNT(*) FROM students stu WHERE stu.batch_id = b.id AND stu.deleted_at IS NULL) AS student_count
    FROM batches b
    JOIN courses c ON c.id = b.course_id
    LEFT JOIN semesters s ON s.id = b.current_semester_id
    WHERE 1=1
  `;
  const params = [];

  if (courseId) {
    sql += ` AND b.course_id = ?`;
    params.push(courseId);
  }

  sql += ` ORDER BY b.admission_year DESC, b.name ASC;`;
  const [rows] = await query(sql, params);
  return rows;
}

/**
 * Find batch by ID.
 *
 * @param {number|string} id
 * @returns {Promise<object|null>}
 */
async function findBatchById(id) {
  const sql = `
    SELECT 
      b.id,
      b.course_id,
      c.code AS course_code,
      c.name AS course_name,
      b.name,
      b.admission_year,
      b.graduation_year,
      b.current_semester_id,
      b.created_at
    FROM batches b
    JOIN courses c ON c.id = b.course_id
    WHERE b.id = ?
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  return rows[0] || null;
}

/**
 * Create a new student batch / cohort.
 *
 * @param {object} batchData
 * @returns {Promise<number>} Inserted batch ID.
 */
async function createBatch({ courseId, name, admissionYear, graduationYear, currentSemesterId = null }) {
  const sql = `
    INSERT INTO batches (course_id, name, admission_year, graduation_year, current_semester_id)
    VALUES (?, ?, ?, ?, ?);
  `;
  const [result] = await query(sql, [
    courseId,
    name.trim(),
    admissionYear,
    graduationYear,
    currentSemesterId || null
  ]);
  return result.insertId;
}

/**
 * List sections with batch details.
 *
 * @param {object} [filters]
 * @param {number|string} [filters.batchId]
 * @returns {Promise<Array<object>>}
 */
async function findSections({ batchId = null } = {}) {
  let sql = `
    SELECT 
      sec.id,
      sec.batch_id,
      b.name AS batch_name,
      c.code AS course_code,
      c.name AS course_name,
      sec.name,
      sec.capacity,
      sec.created_at,
      (SELECT COUNT(*) FROM student_semester_enrollments sse WHERE sse.section_id = sec.id AND sse.is_current = TRUE) AS enrolled_students_count
    FROM sections sec
    JOIN batches b ON b.id = sec.batch_id
    JOIN courses c ON c.id = b.course_id
    WHERE 1=1
  `;
  const params = [];

  if (batchId) {
    sql += ` AND sec.batch_id = ?`;
    params.push(batchId);
  }

  sql += ` ORDER BY b.name ASC, sec.name ASC;`;
  const [rows] = await query(sql, params);
  return rows;
}

/**
 * Find section by ID.
 *
 * @param {number|string} id
 * @returns {Promise<object|null>}
 */
async function findSectionById(id) {
  const sql = `
    SELECT 
      sec.id,
      sec.batch_id,
      b.name AS batch_name,
      b.course_id,
      sec.name,
      sec.capacity,
      sec.created_at
    FROM sections sec
    JOIN batches b ON b.id = sec.batch_id
    WHERE sec.id = ?
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  return rows[0] || null;
}

/**
 * Create a new section.
 *
 * @param {object} sectionData
 * @returns {Promise<number>} Inserted section ID.
 */
async function createSection({ batchId, name, capacity = 60 }) {
  const sql = `
    INSERT INTO sections (batch_id, name, capacity)
    VALUES (?, ?, ?);
  `;
  const [result] = await query(sql, [batchId, name.trim(), capacity]);
  return result.insertId;
}

/**
 * Update an existing section.
 *
 * @param {number|string} id
 * @param {object} updates
 */
async function updateSection(id, { name, capacity }) {
  const fields = [];
  const params = [];

  if (name !== undefined) {
    fields.push('name = ?');
    params.push(name.trim());
  }
  if (capacity !== undefined) {
    fields.push('capacity = ?');
    params.push(capacity);
  }

  if (fields.length === 0) return;

  const sql = `UPDATE sections SET ${fields.join(', ')} WHERE id = ?;`;
  params.push(id);
  await query(sql, params);
}

module.exports = {
  findBatches,
  findBatchById,
  createBatch,
  findSections,
  findSectionById,
  createSection,
  updateSection
};

