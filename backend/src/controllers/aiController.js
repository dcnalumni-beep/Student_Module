/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * AI Subsystem Controller
 */

const aiService = require('../services/aiService');
const studentRepository = require('../repositories/studentRepository');

async function getStudentRiskAnalysis(req, res, next) {
  try {
    const studentId = parseInt(req.params.studentId, 10);
    const subjectId = req.query.subjectId ? parseInt(req.query.subjectId, 10) : null;
    const result = await aiService.getStudentRiskAnalysis(studentId, subjectId, req.user.id, req.ip);

    res.json({
      success: true,
      statusCode: 200,
      message: 'Predictive student risk analysis generated.',
      data: result,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function generateStudyPlan(req, res, next) {
  try {
    let studentId = req.body.studentId;
    if (!studentId && req.user.studentId) {
      studentId = req.user.studentId;
    }
    if (!studentId) {
      const student = await studentRepository.findByUserId(req.user.id);
      if (student) studentId = student.id;
    }
    if (!studentId) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        error: { code: 'BAD_REQUEST', message: 'Student ID is required.' }
      });
    }

    const plan = await aiService.generateStudyPlan(
      parseInt(studentId, 10),
      req.body,
      req.user.id,
      req.ip
    );

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Personalized study schedule generated successfully.',
      data: plan,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function sendChatMessage(req, res, next) {
  try {
    let studentId = req.body.studentId;
    if (!studentId && req.user.studentId) {
      studentId = req.user.studentId;
    }
    if (!studentId) {
      const student = await studentRepository.findByUserId(req.user.id);
      if (student) studentId = student.id;
    }
    if (!studentId) {
      studentId = 1; // Fallback for admin test dialogue
    }

    const result = await aiService.sendChatMessage(
      parseInt(studentId, 10),
      req.body,
      req.user.id,
      req.ip
    );

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'AI advisor response generated.',
      data: result,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function listChatSessions(req, res, next) {
  try {
    let studentId = req.query.studentId;
    if (!studentId) {
      const student = await studentRepository.findByUserId(req.user.id);
      if (student) studentId = student.id;
    }
    if (!studentId) studentId = 1;

    const sessions = await aiService.listChatSessions(parseInt(studentId, 10));
    res.json({
      success: true,
      statusCode: 200,
      message: 'AI chat sessions retrieved.',
      data: sessions,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getSessionMessages(req, res, next) {
  try {
    let studentId = req.query.studentId;
    if (!studentId) {
      const student = await studentRepository.findByUserId(req.user.id);
      if (student) studentId = student.id;
    }
    if (!studentId) studentId = 1;

    const result = await aiService.getChatSessionMessages(
      parseInt(req.params.id, 10),
      parseInt(studentId, 10)
    );
    res.json({
      success: true,
      statusCode: 200,
      message: 'Session message history retrieved.',
      data: result,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function listStudentInsights(req, res, next) {
  try {
    const studentId = parseInt(req.params.studentId, 10);
    const insights = await aiService.listStudentInsights(studentId);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Historical performance insights retrieved.',
      data: insights,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function listStudentStudyPlans(req, res, next) {
  try {
    const studentId = parseInt(req.params.studentId, 10);
    const plans = await aiService.listStudentStudyPlans(studentId);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Student study plans retrieved.',
      data: plans,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

module.exports = {
  getStudentRiskAnalysis,
  generateStudyPlan,
  sendChatMessage,
  listChatSessions,
  getSessionMessages,
  listStudentInsights,
  listStudentStudyPlans
};

