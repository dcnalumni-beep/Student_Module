/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Database Configuration & Connection Pool Management
 *
 * Driver: mysql2/promise
 * Targets: MySQL 26.10.0 / 8.4 LTS / 9.x
 */

const mysql = require('mysql2/promise');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from project root .env if not already loaded
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config(); // fallback to local directory .env

const poolConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'studentmodule_app',
  password: process.env.DB_PASSWORD || 'Root@1234',
  database: process.env.DB_NAME || 'studentmodule_db',
  waitForConnections: process.env.DB_WAIT_FOR_CONNECTIONS !== 'false',
  connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '20', 10),
  queueLimit: parseInt(process.env.DB_QUEUE_LIMIT || '0', 10),
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  // CRITICAL: decimalNumbers must be false to return DECIMAL types as exact strings
  // preventing binary floating point rounding errors in financial transactions
  decimalNumbers: false,
  timezone: '+00:00',
  charset: 'utf8mb4'
};

const pool = mysql.createPool(poolConfig);

/**
 * Execute a query with automatic connection management from the pool.
 *
 * @param {string} sql - Parameterized SQL query string.
 * @param {Array<any>} [params] - Query parameter bindings.
 * @returns {Promise<[any, any]>} - Results array and field metadata.
 */
async function query(sql, params = []) {
  return await pool.query(sql, params);
}

/**
 * Executes a callback within a managed database transaction.
 * Automatically acquires connection, begins transaction, commits on success,
 * rolls back on error, and releases connection back to pool.
 *
 * @param {Function} callback - Async function receiving (connection).
 * @returns {Promise<any>} - Returns value from callback.
 */
async function withTransaction(callback) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * Probes MySQL server health, version, and validates connection pool.
 *
 * @returns {Promise<object>} Database diagnostics.
 */
async function pingDatabase() {
  const [rows] = await pool.query(`
    SELECT 
      VERSION() AS server_version,
      DATABASE() AS current_database,
      CURRENT_USER() AS connected_user,
      (SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE()) AS table_count
  `);
  return rows[0];
}

module.exports = {
  pool,
  query,
  withTransaction,
  pingDatabase
};

