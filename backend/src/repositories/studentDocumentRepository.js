/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Student Document Vault Repository
 *
 * Direct database access layer for encrypted student credentials (`student_documents`).
 */

const { query } = require('../config/database');

/**
 * Register a newly uploaded student document in the vault.
 *
 * @param {object} data
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<number>} Inserted document ID.
 */
async function create(data, client = null) {
  const sql = `
    INSERT INTO student_documents (
      student_id,
      document_type,
      file_path,
      file_name,
      mime_type,
      verification_status,
      verified_by_user_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?);
  `;
  const params = [
    data.studentId,
    data.documentType,
    data.filePath,
    data.fileName,
    data.mimeType || 'application/pdf',
    data.verificationStatus || 'PENDING',
    data.verifiedByUserId || null
  ];

  const executor = client ? client.query.bind(client) : query;
  const [result] = await executor(sql, params);
  return result.insertId;
}

/**
 * Retrieve document by primary key ID.
 *
 * @param {number|string} id
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<object|null>}
 */
async function findById(id, client = null) {
  const sql = `
    SELECT 
      sd.id,
      sd.student_id,
      s.user_id,
      s.registration_number,
      u.first_name AS student_first_name,
      u.last_name AS student_last_name,
      u.email AS student_email,
      sd.document_type,
      sd.file_path,
      sd.file_name,
      sd.mime_type,
      sd.verification_status,
      sd.verified_by_user_id,
      u_v.first_name AS verifier_first_name,
      u_v.last_name AS verifier_last_name,
      sd.created_at
    FROM student_documents sd
    JOIN students s ON s.id = sd.student_id
    JOIN users u ON u.id = s.user_id
    LEFT JOIN users u_v ON u_v.id = sd.verified_by_user_id
    WHERE sd.id = ?
    LIMIT 1;
  `;
  const executor = client ? client.query.bind(client) : query;
  const [rows] = await executor(sql, [id]);
  return rows[0] || null;
}

/**
 * List all documents uploaded by or for a specific student.
 *
 * @param {number|string} studentId
 * @returns {Promise<Array<object>>}
 */
async function findByStudentId(studentId) {
  const sql = `
    SELECT 
      sd.id,
      sd.student_id,
      sd.document_type,
      sd.file_path,
      sd.file_name,
      sd.mime_type,
      sd.verification_status,
      sd.verified_by_user_id,
      u_v.first_name AS verifier_first_name,
      u_v.last_name AS verifier_last_name,
      sd.created_at
    FROM student_documents sd
    LEFT JOIN users u_v ON u_v.id = sd.verified_by_user_id
    WHERE sd.student_id = ?
    ORDER BY sd.id DESC;
  `;
  const [rows] = await query(sql, [studentId]);
  return rows;
}

/**
 * Update document verification status and recorder ID.
 *
 * @param {number|string} id
 * @param {'VERIFIED' | 'REJECTED' | 'PENDING'} status
 * @param {number|string} verifiedByUserId
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<boolean>}
 */
async function updateVerification(id, status, verifiedByUserId, client = null) {
  const sql = `
    UPDATE student_documents
    SET 
      verification_status = ?,
      verified_by_user_id = ?
    WHERE id = ?;
  `;
  const executor = client ? client.query.bind(client) : query;
  const [result] = await executor(sql, [status, verifiedByUserId, id]);
  return result.affectedRows > 0;
}

/**
 * Delete a document from the digital vault.
 *
 * @param {number|string} id
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<boolean>}
 */
async function remove(id, client = null) {
  const sql = `DELETE FROM student_documents WHERE id = ?;`;
  const executor = client ? client.query.bind(client) : query;
  const [result] = await executor(sql, [id]);
  return result.affectedRows > 0;
}

module.exports = {
  create,
  findById,
  findByStudentId,
  updateVerification,
  remove
};

