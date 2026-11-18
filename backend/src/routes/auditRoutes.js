/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * System Audit Trail & Security Ledger Routes
 *
 * RBAC Capabilities:
 * - AUDIT_READ
 */

const express = require('express');
const router = express.Router();

const auditController = require('../controllers/auditController');
const { requireAuth, requirePermission } = require('../middleware/auth');

router.get(
  '/actions',
  requireAuth,
  requirePermission('AUDIT_READ'),
  auditController.getDistinctActions
);

router.get(
  '/stats',
  requireAuth,
  requirePermission('AUDIT_READ'),
  auditController.getAuditStats
);

router.get(
  '/',
  requireAuth,
  requirePermission('AUDIT_READ'),
  auditController.listAuditLogs
);

module.exports = router;

