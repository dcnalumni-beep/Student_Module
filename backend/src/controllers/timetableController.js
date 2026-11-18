/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Timetable & Room Scheduling Controller
 */

const timetableService = require('../services/timetableService');

// -----------------------------------------------------------------------------
// TIMETABLE HEADERS
// -----------------------------------------------------------------------------

async function listTimetables(req, res, next) {
  try {
    const { academicYearId, semesterId, sectionId, status, page, limit } = req.query;
    const result = await timetableService.getAllTimetables({
      academicYearId: academicYearId ? parseInt(academicYearId, 10) : null,
      semesterId: semesterId ? parseInt(semesterId, 10) : null,
      sectionId: sectionId ? parseInt(sectionId, 10) : null,
      status,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20
    });

    res.json({
      success: true,
      statusCode: 200,
      message: 'Timetables retrieved successfully.',
      data: result.timetables,
      meta: {
        totalRecords: result.total,
        page: page ? parseInt(page, 10) : 1,
        limit: limit ? parseInt(limit, 10) : 20,
        totalPages: Math.ceil(result.total / (limit ? parseInt(limit, 10) : 20)),
        requestId: req.id
      }
    });
  } catch (err) { next(err); }
}

async function getTimetable(req, res, next) {
  try {
    const timetable = await timetableService.getTimetableById(req.params.id);
    res.json({
      success: true,
      statusCode: 200,
      data: timetable,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getActiveSectionTimetable(req, res, next) {
  try {
    const { sectionId } = req.params;
    const { semesterId } = req.query;
    const timetable = await timetableService.getActiveTimetableForSection(
      parseInt(sectionId, 10),
      parseInt(semesterId, 10)
    );
    res.json({
      success: true,
      statusCode: 200,
      data: timetable,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function createTimetable(req, res, next) {
  try {
    const timetable = await timetableService.createTimetable(req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Timetable version created in DRAFT status.',
      data: timetable,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function updateTimetable(req, res, next) {
  try {
    const timetable = await timetableService.updateTimetable(req.params.id, req.body, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Timetable updated successfully.',
      data: timetable,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function activateTimetable(req, res, next) {
  try {
    const timetable = await timetableService.activateTimetable(req.params.id, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Timetable version formally approved and activated.',
      data: timetable,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function deleteTimetable(req, res, next) {
  try {
    const result = await timetableService.deleteTimetable(req.params.id, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: result.message,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

// -----------------------------------------------------------------------------
// TIMETABLE PERIOD SLOTS
// -----------------------------------------------------------------------------

async function addSlot(req, res, next) {
  try {
    const slot = await timetableService.addSlot(req.params.id, req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Period slot scheduled successfully.',
      data: slot,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function updateSlot(req, res, next) {
  try {
    const slot = await timetableService.updateSlot(req.params.slotId, req.body, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Period slot updated successfully.',
      data: slot,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function deleteSlot(req, res, next) {
  try {
    const result = await timetableService.deleteSlot(req.params.slotId, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: result.message,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

// -----------------------------------------------------------------------------
// FACULTY & ROOM SCHEDULES
// -----------------------------------------------------------------------------

async function getFacultySchedule(req, res, next) {
  try {
    const { facultyId } = req.params;
    const { semesterId } = req.query;
    const schedule = await timetableService.getFacultySchedule(
      parseInt(facultyId, 10),
      semesterId ? parseInt(semesterId, 10) : null
    );

    res.json({
      success: true,
      statusCode: 200,
      message: 'Faculty weekly schedule retrieved.',
      data: schedule,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getRoomSchedule(req, res, next) {
  try {
    const { roomNumber } = req.params;
    const { semesterId } = req.query;
    const schedule = await timetableService.getRoomSchedule(
      roomNumber,
      semesterId ? parseInt(semesterId, 10) : null
    );

    res.json({
      success: true,
      statusCode: 200,
      message: 'Room weekly occupancy schedule retrieved.',
      data: schedule,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

module.exports = {
  listTimetables,
  getTimetable,
  getActiveSectionTimetable,
  createTimetable,
  updateTimetable,
  activateTimetable,
  deleteTimetable,
  addSlot,
  updateSlot,
  deleteSlot,
  getFacultySchedule,
  getRoomSchedule
};

