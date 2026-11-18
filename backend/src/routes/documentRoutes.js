/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Student Digital Document Vault Routes
 *
 * RBAC Capabilities:
 * - DOCUMENT_UPLOAD
 * - DOCUMENT_READ
 * - DOCUMENT_VERIFY
 */

const express = require('express');
const router = express.Router();

const documentController = require('../controllers/documentController');
const { requireAuth, requirePermission } = require('../middleware/auth');
const validate = require('../middleware/validate');

const {
  uploadDocumentSchema,
  verifyDocumentSchema
} = require('../validators/libraryValidators');

// -----------------------------------------------------------------------------
// 1. STUDENT-NESTED VAULT ENDPOINTS
// -----------------------------------------------------------------------------

router.post(
  '/students/:studentId/documents',
  requireAuth,
  requirePermission('DOCUMENT_UPLOAD'),
  validate(uploadDocumentSchema),
  documentController.uploadDocument
);

router.get(
  '/students/:studentId/documents',
  requireAuth,
  requirePermission('DOCUMENT_READ'),
  documentController.listStudentDocuments
);

// -----------------------------------------------------------------------------
// 2. DOCUMENT RESOURCE SPECIFIC ENDPOINTS
// -----------------------------------------------------------------------------

router.get(
  '/documents/:id',
  requireAuth,
  requirePermission('DOCUMENT_READ'),
  documentController.getDocument
);

router.patch(
  '/documents/:id/verify',
  requireAuth,
  requirePermission('DOCUMENT_VERIFY'),
  validate(verifyDocumentSchema),
  documentController.verifyDocument
);

router.delete(
  '/documents/:id',
  requireAuth,
  requirePermission('DOCUMENT_UPLOAD'),
  documentController.deleteDocument
);

module.exports = router;

