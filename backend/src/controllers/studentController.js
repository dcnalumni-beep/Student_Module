/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Student Demographic Controller
 */

const studentService = require('../services/studentService');

async function listStudents(req, res, next) {
  try {
    const { departmentId, courseId, batchId, status, search, page, limit } = req.query;
    const result = await studentService.getAllStudents({
      departmentId: departmentId ? parseInt(departmentId, 10) : null,
      courseId: courseId ? parseInt(courseId, 10) : null,
      batchId: batchId ? parseInt(batchId, 10) : null,
      status,
      search,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20
    });

    res.json({
      success: true,
      statusCode: 200,
      message: 'Student profiles retrieved successfully.',
      data: result.students,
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

async function getStudent(req, res, next) {
  try {
    const student = await studentService.getStudentById(req.params.id);
    res.json({ success: true, statusCode: 200, data: student, meta: { requestId: req.id } });
  } catch (err) { next(err); }
}

async function createStudent(req, res, next) {
  try {
    const student = await studentService.registerStudentAdmission(req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Student admission registered successfully.',
      data: student,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function updateStudent(req, res, next) {
  try {
    const student = await studentService.updateStudentProfile(req.params.id, req.body, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Student profile updated successfully.',
      data: student,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function updateStudentStatus(req, res, next) {
  try {
    const student = await studentService.updateAdmissionStatus(req.params.id, req.body.status, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: `Student admission status updated to [${req.body.status}].`,
      data: student,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function enrollStudentTerm(req, res, next) {
  try {
    const currentEnrollment = await studentService.enrollInTerm(req.params.id, req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Student enrolled in semester term successfully.',
      data: currentEnrollment,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getStudentEnrollments(req, res, next) {
  try {
    const history = await studentService.getStudentEnrollments(req.params.id);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Student term enrollment history retrieved.',
      data: history,
      meta: { count: history.length, requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function addStudentParent(req, res, next) {
  try {
    const parents = await studentService.addParentAndLink(req.params.id, req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Parent profile linked to student successfully.',
      data: parents,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getStudentParents(req, res, next) {
  try {
    const parents = await studentService.getStudentParents(req.params.id);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Student parent relationships retrieved.',
      data: parents,
      meta: { count: parents.length, requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function extractStudentFromImage(req, res) {
  const { imageDataUrl } = req.body;
  const base64Match = String(imageDataUrl || '').match(/^data:image\/[a-zA-Z0-9+.-]+;base64,(.+)$/);
  if (!base64Match) {
    return res.status(400).json({
      success: false,
      statusCode: 400,
      error: { code: 'INVALID_IMAGE', message: 'Image must be a valid base64 data URL.' }
    });
  }

  const base64Image = base64Match[1];
  const ollamaHost = process.env.OLLAMA_HOST || 'http://127.0.0.1:11434';
  const ollamaApiKey = process.env.OLLAMA_API_KEY || '';
  const visionModel = process.env.OLLAMA_VISION_MODEL || 'gemma3';

  try {
    const headers = { 'Content-Type': 'application/json' };
    if (ollamaApiKey && ollamaHost.includes('ollama.com')) {
      headers.Authorization = `Bearer ${ollamaApiKey}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 18000);

    const response = await fetch(`${ollamaHost.replace(/\/$/, '')}/api/chat`, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        model: visionModel,
        stream: false,
        messages: [
          {
            role: 'user',
            content:
              'Read this student admission record image carefully and transcribe all visible printed or handwritten fields as plain lines in "Label: Value" format (e.g., Register Number, Student Name, Date of Birth, Gender, Department, Year, Section, Admission Type, Blood Group, Email, Student Phone, Parent Name, Parent Phone, 10th Percentage, 12th Percentage, Address). Do not guess unreadable text.',
            images: [base64Image]
          }
        ]
      })
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      return res.status(503).json({
        success: false,
        statusCode: 503,
        data: { fallback: 'CLIENT_OCR', reason: `Vision service returned HTTP ${response.status}.` },
        meta: { requestId: req.id }
      });
    }

    const payload = await response.json();
    const rawText = payload?.message?.content || '';
    if (!rawText.trim()) {
      return res.status(503).json({
        success: false,
        statusCode: 503,
        data: { fallback: 'CLIENT_OCR', reason: 'Vision service returned empty text.' },
        meta: { requestId: req.id }
      });
    }

    return res.json({
      success: true,
      statusCode: 200,
      message: 'Student record extracted using AI Vision model.',
      data: { rawText, engine: `Ollama Vision (${visionModel})`, avgConfidence: 82 },
      meta: { requestId: req.id }
    });
  } catch (err) {
    return res.status(503).json({
      success: false,
      statusCode: 503,
      data: { fallback: 'CLIENT_OCR', reason: err.name === 'AbortError' ? 'Vision timeout.' : 'Vision model unavailable.' },
      meta: { requestId: req.id }
    });
  }
}

module.exports = {
  listStudents,
  getStudent,
  createStudent,
  updateStudent,
  updateStudentStatus,
  enrollStudentTerm,
  getStudentEnrollments,
  addStudentParent,
  getStudentParents,
  extractStudentFromImage
};

