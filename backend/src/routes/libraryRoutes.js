/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Library Management & Circulation Routes
 *
 * RBAC Capabilities:
 * - LIBRARY_BOOK_READ
 * - LIBRARY_BOOK_MANAGE
 * - LIBRARY_CIRCULATION
 */

const express = require('express');
const router = express.Router();

const libraryController = require('../controllers/libraryController');
const { requireAuth, requirePermission } = require('../middleware/auth');
const validate = require('../middleware/validate');

const {
  createBookSchema,
  updateBookSchema,
  issueLoanSchema,
  returnLoanSchema
} = require('../validators/libraryValidators');

// -----------------------------------------------------------------------------
// 1. CIRCULATION & LOAN TRACKING (Precedes parameterized /books/:id routes)
// -----------------------------------------------------------------------------

router.get(
  '/loans/active',
  requireAuth,
  requirePermission('LIBRARY_CIRCULATION'),
  libraryController.listActiveLoans
);

router.get(
  '/loans/user/:userId',
  requireAuth,
  requirePermission('LIBRARY_BOOK_READ'),
  libraryController.getUserLoans
);

router.get(
  '/loans/:id',
  requireAuth,
  requirePermission('LIBRARY_BOOK_READ'),
  libraryController.getLoan
);

router.post(
  '/loans/issue',
  requireAuth,
  requirePermission('LIBRARY_CIRCULATION'),
  validate(issueLoanSchema),
  libraryController.issueLoan
);

router.post(
  '/loans/:id/return',
  requireAuth,
  requirePermission('LIBRARY_CIRCULATION'),
  validate(returnLoanSchema),
  libraryController.returnLoan
);

// -----------------------------------------------------------------------------
// 2. BOOK CATALOG MANAGEMENT
// -----------------------------------------------------------------------------

router.get(
  '/books',
  requireAuth,
  requirePermission('LIBRARY_BOOK_READ'),
  libraryController.listBooks
);

router.get(
  '/books/:id',
  requireAuth,
  requirePermission('LIBRARY_BOOK_READ'),
  libraryController.getBook
);

router.post(
  '/books',
  requireAuth,
  requirePermission('LIBRARY_BOOK_MANAGE'),
  validate(createBookSchema),
  libraryController.createBook
);

router.put(
  '/books/:id',
  requireAuth,
  requirePermission('LIBRARY_BOOK_MANAGE'),
  validate(updateBookSchema),
  libraryController.updateBook
);

router.delete(
  '/books/:id',
  requireAuth,
  requirePermission('LIBRARY_BOOK_MANAGE'),
  libraryController.deleteBook
);

module.exports = router;

