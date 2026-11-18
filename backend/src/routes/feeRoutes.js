/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Fee Management & Ledger Routes
 *
 * RBAC Capabilities:
 * - FEE_READ
 * - FEE_STRUCTURE_MANAGE
 * - FEE_DUES_MANAGE
 * - FEE_PAYMENT_COLLECT
 * - FEE_REFUND_PROCESS
 * - FEE_REVERSAL_PROCESS
 */

const express = require('express');
const router = express.Router();

const feeController = require('../controllers/feeController');
const { requireAuth, requirePermission } = require('../middleware/auth');
const validate = require('../middleware/validate');

const {
  createFeeStructureSchema,
  updateFeeStructureSchema,
  allocateFeeDueSchema,
  applyConcessionSchema,
  collectPaymentSchema,
  processRefundSchema,
  processReversalSchema
} = require('../validators/feeValidators');

// -----------------------------------------------------------------------------
// 1. REPORTS & LEDGER ANALYTICS (Must precede parameterized routes)
// -----------------------------------------------------------------------------

router.get(
  '/defaulters',
  requireAuth,
  requirePermission('FEE_READ'),
  feeController.getDefaulters
);

router.get(
  '/summary',
  requireAuth,
  requirePermission('FEE_READ'),
  feeController.getLedgerSummary
);

// -----------------------------------------------------------------------------
// 2. FEE STRUCTURES
// -----------------------------------------------------------------------------

router.get(
  '/structures',
  requireAuth,
  requirePermission('FEE_READ'),
  feeController.listFeeStructures
);

router.get(
  '/structures/:id',
  requireAuth,
  requirePermission('FEE_READ'),
  feeController.getFeeStructure
);

router.post(
  '/structures',
  requireAuth,
  requirePermission('FEE_STRUCTURE_MANAGE'),
  validate(createFeeStructureSchema),
  feeController.createFeeStructure
);

router.put(
  '/structures/:id',
  requireAuth,
  requirePermission('FEE_STRUCTURE_MANAGE'),
  validate(updateFeeStructureSchema),
  feeController.updateFeeStructure
);

router.delete(
  '/structures/:id',
  requireAuth,
  requirePermission('FEE_STRUCTURE_MANAGE'),
  feeController.deleteFeeStructure
);

// -----------------------------------------------------------------------------
// 3. STUDENT FEE DUES (ALLOCATION & CONCESSIONS)
// -----------------------------------------------------------------------------

router.post(
  '/dues',
  requireAuth,
  requirePermission('FEE_DUES_MANAGE'),
  validate(allocateFeeDueSchema),
  feeController.allocateFeeDue
);

router.get(
  '/dues',
  requireAuth,
  requirePermission('FEE_READ'),
  feeController.listFeeDues
);

router.get(
  '/dues/:id',
  requireAuth,
  requirePermission('FEE_READ'),
  feeController.getFeeDue
);

router.get(
  '/students/:studentId/dues',
  requireAuth,
  requirePermission('FEE_READ'),
  feeController.getStudentDues
);

router.patch(
  '/dues/:id/concession',
  requireAuth,
  requirePermission('FEE_DUES_MANAGE'),
  validate(applyConcessionSchema),
  feeController.applyConcession
);

// -----------------------------------------------------------------------------
// 4. FEE PAYMENTS, REFUNDS & REVERSALS
// -----------------------------------------------------------------------------

router.post(
  '/payments',
  requireAuth,
  requirePermission('FEE_PAYMENT_COLLECT'),
  validate(collectPaymentSchema),
  feeController.collectPayment
);

router.get(
  '/payments',
  requireAuth,
  requirePermission('FEE_READ'),
  feeController.listPayments
);

router.get(
  '/payments/:id',
  requireAuth,
  requirePermission('FEE_READ'),
  feeController.getPayment
);

router.post(
  '/payments/:id/refund',
  requireAuth,
  requirePermission('FEE_REFUND_PROCESS'),
  validate(processRefundSchema),
  feeController.processRefund
);

router.post(
  '/payments/:id/reverse',
  requireAuth,
  requirePermission('FEE_REVERSAL_PROCESS'),
  validate(processReversalSchema),
  feeController.processReversal
);

module.exports = router;

