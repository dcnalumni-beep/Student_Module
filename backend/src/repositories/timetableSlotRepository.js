/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Timetable Weekly Period Slots & Conflict Detection Repository
 */

const { query } = require('../config/database');

/**
 * Retrieve all period slots for a timetable ordered chronologically.
 *
 * @param {number|string} timetableId
 * @returns {Promise<Array<object>>}
 */
async function findSlotsByTimetableId(timetableId) {
  const sql = `
    SELECT 
      ts.id,
      ts.timetable_id,
      ts.faculty_subject_allocation_id,
      ts.subject_id,
      sub.code AS subject_code,
      sub.name AS subject_name,
      sub.credits AS subject_credits,
      sub.type AS subject_type,
      ts.faculty_id,
      f.employee_id AS faculty_employee_id,
      CONCAT(u.first_name, ' ', u.last_name) AS faculty_name,
      ts.day_of_week,
      TIME_FORMAT(ts.start_time, '%H:%i') AS start_time,
      TIME_FORMAT(ts.end_time, '%H:%i') AS end_time,
      ts.room_number
    FROM timetable_slots ts
    JOIN subjects sub ON sub.id = ts.subject_id
    JOIN faculty f ON f.id = ts.faculty_id
    JOIN users u ON u.id = f.user_id
    WHERE ts.timetable_id = ?
    ORDER BY 
      FIELD(ts.day_of_week, 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'),
      ts.start_time ASC;
  `;
  const [rows] = await query(sql, [timetableId]);
  return rows;
}

/**
 * Retrieve a single period slot by ID.
 *
 * @param {number|string} id
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  const sql = `
    SELECT 
      ts.id,
      ts.timetable_id,
      tt.section_id,
      tt.semester_id,
      tt.status AS timetable_status,
      ts.faculty_subject_allocation_id,
      ts.subject_id,
      sub.code AS subject_code,
      sub.name AS subject_name,
      ts.faculty_id,
      f.employee_id AS faculty_employee_id,
      CONCAT(u.first_name, ' ', u.last_name) AS faculty_name,
      ts.day_of_week,
      TIME_FORMAT(ts.start_time, '%H:%i') AS start_time,
      TIME_FORMAT(ts.end_time, '%H:%i') AS end_time,
      ts.room_number
    FROM timetable_slots ts
    JOIN timetables tt ON tt.id = ts.timetable_id
    JOIN subjects sub ON sub.id = ts.subject_id
    JOIN faculty f ON f.id = ts.faculty_id
    JOIN users u ON u.id = f.user_id
    WHERE ts.id = ?
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  return rows[0] || null;
}

/**
 * Insert a new timetable period slot.
 *
 * @param {object} params
 * @returns {Promise<number>} Inserted slot ID.
 */
async function createSlot({
  timetableId,
  facultySubjectAllocationId = null,
  subjectId,
  facultyId,
  dayOfWeek,
  startTime,
  endTime,
  roomNumber
}) {
  const sql = `
    INSERT INTO timetable_slots (
      timetable_id, faculty_subject_allocation_id, subject_id,
      faculty_id, day_of_week, start_time, end_time, room_number
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?);
  `;
  const [result] = await query(sql, [
    timetableId,
    facultySubjectAllocationId || null,
    subjectId,
    facultyId,
    dayOfWeek,
    startTime,
    endTime,
    roomNumber.trim().toUpperCase()
  ]);
  return result.insertId;
}

/**
 * Update a timetable period slot.
 *
 * @param {number|string} id
 * @param {object} updates
 */
async function updateSlot(id, updates) {
  const fields = [];
  const params = [];

  const allowedFields = {
    facultySubjectAllocationId: 'faculty_subject_allocation_id',
    subjectId: 'subject_id',
    facultyId: 'faculty_id',
    dayOfWeek: 'day_of_week',
    startTime: 'start_time',
    endTime: 'end_time',
    roomNumber: 'room_number'
  };

  for (const [key, col] of Object.entries(allowedFields)) {
    if (updates[key] !== undefined) {
      fields.push(`${col} = ?`);
      if (key === 'roomNumber') {
        params.push(updates[key].trim().toUpperCase());
      } else {
        params.push(updates[key]);
      }
    }
  }

  if (fields.length === 0) return;

  const sql = `UPDATE timetable_slots SET ${fields.join(', ')} WHERE id = ?;`;
  params.push(id);
  await query(sql, params);
}

/**
 * Delete a timetable slot by ID.
 *
 * @param {number|string} id
 */
async function deleteSlot(id) {
  const sql = `DELETE FROM timetable_slots WHERE id = ?;`;
  await query(sql, [id]);
}

/**
 * Conflict Detection: Section Period Collision
 * Check if the same section already has a period assigned at overlapping hours on the same day.
 */
async function checkSectionClash({ timetableId, dayOfWeek, startTime, endTime, excludeSlotId = null }) {
  let sql = `
    SELECT 
      ts.id,
      ts.day_of_week,
      TIME_FORMAT(ts.start_time, '%H:%i') AS start_time,
      TIME_FORMAT(ts.end_time, '%H:%i') AS end_time,
      ts.room_number,
      sub.code AS subject_code,
      sub.name AS subject_name
    FROM timetable_slots ts
    JOIN subjects sub ON sub.id = ts.subject_id
    WHERE ts.timetable_id = ?
      AND ts.day_of_week = ?
      AND ts.start_time < ?
      AND ts.end_time > ?
  `;
  const params = [timetableId, dayOfWeek, endTime, startTime];

  if (excludeSlotId) {
    sql += ' AND ts.id != ?';
    params.push(excludeSlotId);
  }

  sql += ' LIMIT 1;';
  const [rows] = await query(sql, params);
  return rows[0] || null;
}

/**
 * Conflict Detection: Faculty Schedule Collision
 * Check if the faculty member is already teaching another section/room at overlapping hours.
 */
async function checkFacultyClash({
  facultyId,
  dayOfWeek,
  startTime,
  endTime,
  timetableId = null,
  excludeSlotId = null
}) {
  let sql = `
    SELECT 
      ts.id,
      ts.timetable_id,
      tt.status AS timetable_status,
      sec.name AS section_name,
      ts.day_of_week,
      TIME_FORMAT(ts.start_time, '%H:%i') AS start_time,
      TIME_FORMAT(ts.end_time, '%H:%i') AS end_time,
      ts.room_number,
      sub.code AS subject_code
    FROM timetable_slots ts
    JOIN timetables tt ON tt.id = ts.timetable_id
    JOIN sections sec ON sec.id = tt.section_id
    JOIN subjects sub ON sub.id = ts.subject_id
    WHERE ts.faculty_id = ?
      AND ts.day_of_week = ?
      AND ts.start_time < ?
      AND ts.end_time > ?
      AND (tt.status = 'ACTIVE' OR ts.timetable_id = ?)
  `;
  const params = [facultyId, dayOfWeek, endTime, startTime, timetableId || 0];

  if (excludeSlotId) {
    sql += ' AND ts.id != ?';
    params.push(excludeSlotId);
  }

  sql += ' LIMIT 1;';
  const [rows] = await query(sql, params);
  return rows[0] || null;
}

/**
 * Conflict Detection: Room Double-Booking Collision
 * Check if the classroom/lab is already occupied at overlapping hours on the same day.
 */
async function checkRoomClash({
  roomNumber,
  dayOfWeek,
  startTime,
  endTime,
  timetableId = null,
  excludeSlotId = null
}) {
  let sql = `
    SELECT 
      ts.id,
      ts.timetable_id,
      tt.status AS timetable_status,
      sec.name AS section_name,
      ts.day_of_week,
      TIME_FORMAT(ts.start_time, '%H:%i') AS start_time,
      TIME_FORMAT(ts.end_time, '%H:%i') AS end_time,
      ts.room_number,
      sub.code AS subject_code
    FROM timetable_slots ts
    JOIN timetables tt ON tt.id = ts.timetable_id
    JOIN sections sec ON sec.id = tt.section_id
    JOIN subjects sub ON sub.id = ts.subject_id
    WHERE ts.room_number = ?
      AND ts.day_of_week = ?
      AND ts.start_time < ?
      AND ts.end_time > ?
      AND (tt.status = 'ACTIVE' OR ts.timetable_id = ?)
  `;
  const params = [roomNumber.trim().toUpperCase(), dayOfWeek, endTime, startTime, timetableId || 0];

  if (excludeSlotId) {
    sql += ' AND ts.id != ?';
    params.push(excludeSlotId);
  }

  sql += ' LIMIT 1;';
  const [rows] = await query(sql, params);
  return rows[0] || null;
}

/**
 * Retrieve comprehensive weekly schedule for a faculty member.
 */
async function findSlotsByFaculty(facultyId, semesterId = null) {
  let sql = `
    SELECT 
      ts.id,
      ts.timetable_id,
      tt.status AS timetable_status,
      sec.name AS section_name,
      c.code AS course_code,
      sub.code AS subject_code,
      sub.name AS subject_name,
      ts.day_of_week,
      TIME_FORMAT(ts.start_time, '%H:%i') AS start_time,
      TIME_FORMAT(ts.end_time, '%H:%i') AS end_time,
      ts.room_number
    FROM timetable_slots ts
    JOIN timetables tt ON tt.id = ts.timetable_id
    JOIN sections sec ON sec.id = tt.section_id
    JOIN batches b ON b.id = sec.batch_id
    JOIN courses c ON c.id = b.course_id
    JOIN subjects sub ON sub.id = ts.subject_id
    WHERE ts.faculty_id = ?
      AND tt.status = 'ACTIVE'
  `;
  const params = [facultyId];

  if (semesterId) {
    sql += ' AND tt.semester_id = ?';
    params.push(semesterId);
  }

  sql += `
    ORDER BY 
      FIELD(ts.day_of_week, 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'),
      ts.start_time ASC;
  `;
  const [rows] = await query(sql, params);
  return rows;
}

/**
 * Retrieve comprehensive weekly schedule for a classroom / lab.
 */
async function findSlotsByRoom(roomNumber, semesterId = null) {
  let sql = `
    SELECT 
      ts.id,
      ts.timetable_id,
      tt.status AS timetable_status,
      sec.name AS section_name,
      c.code AS course_code,
      sub.code AS subject_code,
      sub.name AS subject_name,
      f.employee_id AS faculty_employee_id,
      CONCAT(u.first_name, ' ', u.last_name) AS faculty_name,
      ts.day_of_week,
      TIME_FORMAT(ts.start_time, '%H:%i') AS start_time,
      TIME_FORMAT(ts.end_time, '%H:%i') AS end_time,
      ts.room_number
    FROM timetable_slots ts
    JOIN timetables tt ON tt.id = ts.timetable_id
    JOIN sections sec ON sec.id = tt.section_id
    JOIN batches b ON b.id = sec.batch_id
    JOIN courses c ON c.id = b.course_id
    JOIN subjects sub ON sub.id = ts.subject_id
    JOIN faculty f ON f.id = ts.faculty_id
    JOIN users u ON u.id = f.user_id
    WHERE ts.room_number = ?
      AND tt.status = 'ACTIVE'
  `;
  const params = [roomNumber.trim().toUpperCase()];

  if (semesterId) {
    sql += ' AND tt.semester_id = ?';
    params.push(semesterId);
  }

  sql += `
    ORDER BY 
      FIELD(ts.day_of_week, 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'),
      ts.start_time ASC;
  `;
  const [rows] = await query(sql, params);
  return rows;
}

module.exports = {
  findSlotsByTimetableId,
  findById,
  createSlot,
  updateSlot,
  deleteSlot,
  checkSectionClash,
  checkFacultyClash,
  checkRoomClash,
  findSlotsByFaculty,
  findSlotsByRoom
};

