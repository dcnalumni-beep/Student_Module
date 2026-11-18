/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Library Book Repository
 *
 * Direct database access layer for library inventory catalog (`library_books`).
 */

const { query } = require('../config/database');

/**
 * Insert a new book record into the catalog.
 *
 * @param {object} data
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<number>} Inserted book ID.
 */
async function create(data, client = null) {
  const sql = `
    INSERT INTO library_books (
      isbn,
      title,
      author,
      publisher,
      edition,
      department_id,
      rack_location,
      total_copies,
      available_copies
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
  `;
  const total = parseInt(data.totalCopies, 10);
  const available = data.availableCopies !== undefined ? parseInt(data.availableCopies, 10) : total;

  const params = [
    data.isbn,
    data.title,
    data.author,
    data.publisher || null,
    data.edition || null,
    data.departmentId || null,
    data.rackLocation || null,
    total,
    available
  ];

  const executor = client ? client.query.bind(client) : query;
  const [result] = await executor(sql, params);
  return result.insertId;
}

/**
 * Retrieve book by primary key ID.
 *
 * @param {number|string} id
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<object|null>}
 */
async function findById(id, client = null) {
  const sql = `
    SELECT 
      b.id,
      b.isbn,
      b.title,
      b.author,
      b.publisher,
      b.edition,
      b.department_id,
      d.code AS department_code,
      d.name AS department_name,
      b.rack_location,
      b.total_copies,
      b.available_copies,
      b.deleted_at,
      b.created_at
    FROM library_books b
    LEFT JOIN departments d ON d.id = b.department_id
    WHERE b.id = ? AND b.deleted_at IS NULL
    LIMIT 1;
  `;
  const executor = client ? client.query.bind(client) : query;
  const [rows] = await executor(sql, [id]);
  return rows[0] || null;
}

/**
 * Retrieve book by ISBN.
 *
 * @param {string} isbn
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<object|null>}
 */
async function findByIsbn(isbn, client = null) {
  const sql = `
    SELECT 
      id,
      isbn,
      title,
      author,
      total_copies,
      available_copies,
      deleted_at
    FROM library_books
    WHERE isbn = ?
    LIMIT 1;
  `;
  const executor = client ? client.query.bind(client) : query;
  const [rows] = await executor(sql, [isbn]);
  return rows[0] || null;
}

/**
 * List books with search filters and pagination.
 *
 * @param {object} options
 * @returns {Promise<{items: Array<object>, total: number, page: number, limit: number}>}
 */
async function list({
  search,
  departmentId,
  availableOnly = false,
  page = 1,
  limit = 20
} = {}) {
  const whereClauses = ['b.deleted_at IS NULL'];
  const params = [];

  if (departmentId) {
    whereClauses.push('b.department_id = ?');
    params.push(departmentId);
  }
  if (availableOnly) {
    whereClauses.push('b.available_copies > 0');
  }
  if (search) {
    whereClauses.push('(b.title LIKE ? OR b.author LIKE ? OR b.isbn LIKE ?)');
    const term = `%${search.trim()}%`;
    params.push(term, term, term);
  }

  const whereSql = `WHERE ${whereClauses.join(' AND ')}`;

  const countSql = `SELECT COUNT(*) AS total FROM library_books b ${whereSql};`;
  const [countRows] = await query(countSql, params);
  const total = countRows[0].total;

  const offset = (Math.max(1, page) - 1) * Math.max(1, limit);
  const dataSql = `
    SELECT 
      b.id,
      b.isbn,
      b.title,
      b.author,
      b.publisher,
      b.edition,
      b.department_id,
      d.code AS department_code,
      d.name AS department_name,
      b.rack_location,
      b.total_copies,
      b.available_copies,
      b.created_at
    FROM library_books b
    LEFT JOIN departments d ON d.id = b.department_id
    ${whereSql}
    ORDER BY b.id DESC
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
 * Update book metadata.
 *
 * @param {number|string} id
 * @param {object} data
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<boolean>}
 */
async function update(id, data, client = null) {
  const sql = `
    UPDATE library_books
    SET 
      title = ?,
      author = ?,
      publisher = ?,
      edition = ?,
      department_id = ?,
      rack_location = ?,
      total_copies = ?,
      available_copies = ?
    WHERE id = ? AND deleted_at IS NULL;
  `;
  const params = [
    data.title,
    data.author,
    data.publisher || null,
    data.edition || null,
    data.departmentId || null,
    data.rackLocation || null,
    data.totalCopies,
    data.availableCopies,
    id
  ];

  const executor = client ? client.query.bind(client) : query;
  const [result] = await executor(sql, params);
  return result.affectedRows > 0;
}

/**
 * Decrement available copies when a book is loaned.
 *
 * @param {number|string} id
 * @param {import('mysql2/promise').PoolConnection} client
 * @returns {Promise<boolean>}
 */
async function decrementAvailableCopies(id, client) {
  const sql = `
    UPDATE library_books
    SET available_copies = available_copies - 1
    WHERE id = ? AND available_copies > 0 AND deleted_at IS NULL;
  `;
  const [result] = await client.query(sql, [id]);
  return result.affectedRows > 0;
}

/**
 * Increment available copies when a book is returned.
 *
 * @param {number|string} id
 * @param {import('mysql2/promise').PoolConnection} client
 * @returns {Promise<boolean>}
 */
async function incrementAvailableCopies(id, client) {
  const sql = `
    UPDATE library_books
    SET available_copies = available_copies + 1
    WHERE id = ? AND available_copies < total_copies AND deleted_at IS NULL;
  `;
  const [result] = await client.query(sql, [id]);
  return result.affectedRows > 0;
}

/**
 * Soft-delete a book from the catalog.
 *
 * @param {number|string} id
 * @param {import('mysql2/promise').PoolConnection} [client]
 * @returns {Promise<boolean>}
 */
async function softDelete(id, client = null) {
  const sql = `UPDATE library_books SET deleted_at = CURRENT_TIMESTAMP WHERE id = ?;`;
  const executor = client ? client.query.bind(client) : query;
  const [result] = await executor(sql, [id]);
  return result.affectedRows > 0;
}

module.exports = {
  create,
  findById,
  findByIsbn,
  list,
  update,
  decrementAvailableCopies,
  incrementAvailableCopies,
  softDelete
};

