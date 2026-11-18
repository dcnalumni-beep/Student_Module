/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Attendance Slot Reservation & Mutual Exclusion Repository
 */

const { query } = require('../config/database');

/**
 * Find existing slot reservation by unique composite key.
 *
 * @param {object} params
 * @param {object} [connection] Optional transaction connection.
 * @returns {Promise<object|null>}
 */
async function findByUniqueKey({
  sectionId,
  semesterId,
  sessionDate,
  slotNumber,
  sessionType = 'SUBJECT_PERIOD'
}, connection = null) {
  const sql = `
    SELECT id, section_id, semester_id, session_date, slot_number, session_type, reservation_scope, created_at
    FROM attendance_slot_reservations
    WHERE section_id = ? 
      AND semester_id = ? 
      AND session_date = ? 
      AND slot_number = ? 
      AND session_type = ?
    LIMIT 1;
  `;
  const executor = connection ? connection.query.bind(connection) : query;
  const [rows] = await executor(sql, [sectionId, semesterId, sessionDate, slotNumber, sessionType]);
  return rows[0] || null;
}

/**
 * Atomically reserve a slot or return existing reservation.
 *
 * @param {object} params
 * @param {object} [connection]
 * @returns {Promise<object>} Created or existing reservation object.
 */
async function reserveSlot({
  sectionId,
  semesterId,
  sessionDate,
  slotNumber,
  sessionType = 'SUBJECT_PERIOD',
  reservationScope
}, connection = null) {
  const sql = `
    INSERT INTO attendance_slot_reservations (
      section_id, semester_id, session_date, slot_number, session_type, reservation_scope
    ) VALUES (?, ?, ?, ?, ?, ?);
  `;
  const executor = connection ? connection.query.bind(connection) : query;
  const [result] = await executor(sql, [
    sectionId,
    semesterId,
    sessionDate,
    slotNumber,
    sessionType,
    reservationScope
  ]);

  return {
    id: result.insertId,
    sectionId,
    semesterId,
    sessionDate,
    slotNumber,
    sessionType,
    reservationScope
  };
}

/**
 * Find reservation by ID.
 *
 * @param {number|string} id
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  const sql = `
    SELECT id, section_id, semester_id, session_date, slot_number, session_type, reservation_scope, created_at
    FROM attendance_slot_reservations
    WHERE id = ?
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  return rows[0] || null;
}

/**
 * Delete a slot reservation.
 *
 * @param {number|string} id
 * @param {object} [connection]
 */
async function deleteReservation(id, connection = null) {
  const sql = `DELETE FROM attendance_slot_reservations WHERE id = ?;`;
  const executor = connection ? connection.query.bind(connection) : query;
  await executor(sql, [id]);
}

module.exports = {
  findByUniqueKey,
  reserveSlot,
  findById,
  deleteReservation
};

