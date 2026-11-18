/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Student Digital Document Vault Controller
 */

const documentService = require('../services/documentService');

async function uploadDocument(req, res, next) {
  try {
    const studentId = parseInt(req.params.studentId || req.body.studentId, 10);
    const doc = await documentService.uploadDocument(
      { ...req.body, studentId },
      req.user.id,
      req.ip
    );

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Student credential archived in digital vault successfully.',
      data: doc,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getDocument(req, res, next) {
  try {
    const doc = await documentService.getDocumentById(
      parseInt(req.params.id, 10),
      req.user,
      req.ip
    );
    res.json({
      success: true,
      statusCode: 200,
      message: 'Document record retrieved from digital vault.',
      data: doc,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function listStudentDocuments(req, res, next) {
  try {
    const studentId = parseInt(req.params.studentId, 10);
    const result = await documentService.listStudentDocuments(studentId, req.user, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Student document archive retrieved.',
      data: result,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function verifyDocument(req, res, next) {
  try {
    const doc = await documentService.verifyDocument(
      parseInt(req.params.id, 10),
      req.body,
      req.user.id,
      req.ip
    );
    res.json({
      success: true,
      statusCode: 200,
      message: 'Document verification status updated.',
      data: doc,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function deleteDocument(req, res, next) {
  try {
    const result = await documentService.deleteDocument(
      parseInt(req.params.id, 10),
      req.user.id,
      req.ip
    );
    res.json({
      success: true,
      statusCode: 200,
      message: result.message,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

module.exports = {
  uploadDocument,
  getDocument,
  listStudentDocuments,
  verifyDocument,
  deleteDocument
};

