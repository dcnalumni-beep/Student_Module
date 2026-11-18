/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Fee Management & Ledger Controller
 *
 * Exposes standardized REST endpoints for fee structures, student dues,
 * payment collection, refunds, reversals, and financial reporting.
 */

const feeService = require('../services/feeService');

// -----------------------------------------------------------------------------
// 1. FEE STRUCTURES
// -----------------------------------------------------------------------------

async function listFeeStructures(req, res, next) {
  try {
    const { courseId, academicYearId, semesterId, quotaCategory, feePeriodType, page, limit } = req.query;
    const result = await feeService.listFeeStructures({
      courseId: courseId ? parseInt(courseId, 10) : undefined,
      academicYearId: academicYearId ? parseInt(academicYearId, 10) : undefined,
      semesterId: semesterId ? parseInt(semesterId, 10) : undefined,
      quotaCategory,
      feePeriodType,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20
    });

    res.json({
      success: true,
      statusCode: 200,
      message: 'Fee structures retrieved successfully.',
      data: result.items,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit
      },
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getFeeStructure(req, res, next) {
  try {
    const structure = await feeService.getFeeStructureById(parseInt(req.params.id, 10));
    res.json({
      success: true,
      statusCode: 200,
      message: 'Fee structure retrieved successfully.',
      data: structure,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function createFeeStructure(req, res, next) {
  try {
    const structure = await feeService.createFeeStructure(req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Fee structure created successfully.',
      data: structure,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function updateFeeStructure(req, res, next) {
  try {
    const structure = await feeService.updateFeeStructure(
      parseInt(req.params.id, 10),
      req.body,
      req.user.id,
      req.ip
    );
    res.json({
      success: true,
      statusCode: 200,
      message: 'Fee structure updated successfully.',
      data: structure,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function deleteFeeStructure(req, res, next) {
  try {
    const result = await feeService.deleteFeeStructure(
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

// -----------------------------------------------------------------------------
// 2. STUDENT FEE DUES (ALLOCATIONS & CONCESSIONS)
// -----------------------------------------------------------------------------

async function allocateFeeDue(req, res, next) {
  try {
    const due = await feeService.allocateFeeDue(req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Student fee due assessed successfully.',
      data: due,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getFeeDue(req, res, next) {
  try {
    const result = await feeService.getFeeDueById(parseInt(req.params.id, 10));
    res.json({
      success: true,
      statusCode: 200,
      message: 'Student fee due and transactions retrieved.',
      data: result,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function listFeeDues(req, res, next) {
  try {
    const { studentId, academicYearId, semesterId, status, page, limit } = req.query;
    const result = await feeService.listFeeDues({
      studentId: studentId ? parseInt(studentId, 10) : undefined,
      academicYearId: academicYearId ? parseInt(academicYearId, 10) : undefined,
      semesterId: semesterId ? parseInt(semesterId, 10) : undefined,
      status,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20
    });

    res.json({
      success: true,
      statusCode: 200,
      message: 'Student fee dues list retrieved.',
      data: result.items,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit
      },
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getStudentDues(req, res, next) {
  try {
    const studentId = parseInt(req.params.studentId, 10);
    const ledger = await feeService.getStudentDues(studentId);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Student fee ledger retrieved.',
      data: ledger,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function applyConcession(req, res, next) {
  try {
    const due = await feeService.applyConcession(
      parseInt(req.params.id, 10),
      req.body,
      req.user.id,
      req.ip
    );
    res.json({
      success: true,
      statusCode: 200,
      message: 'Fee concession applied and balance recalculated.',
      data: due,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

// -----------------------------------------------------------------------------
// 3. FEE PAYMENTS, REFUNDS & REVERSALS
// -----------------------------------------------------------------------------

async function collectPayment(req, res, next) {
  try {
    const idempotencyKey = req.headers['x-idempotency-key'] || req.body.idempotencyKey;
    const { payment, isIdempotentReplay } = await feeService.collectPayment(
      { ...req.body, idempotencyKey },
      req.user.id,
      req.ip
    );

    const statusCode = isIdempotentReplay ? 200 : 201;
    res.status(statusCode).json({
      success: true,
      statusCode,
      message: isIdempotentReplay
        ? 'Duplicate payment request resolved via idempotency key.'
        : 'Fee payment collected and receipt generated successfully.',
      data: payment,
      meta: {
        requestId: req.id,
        isIdempotentReplay
      }
    });
  } catch (err) { next(err); }
}

async function getPayment(req, res, next) {
  try {
    const payment = await feeService.getPaymentById(parseInt(req.params.id, 10));
    res.json({
      success: true,
      statusCode: 200,
      message: 'Fee payment receipt retrieved.',
      data: payment,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function processRefund(req, res, next) {
  try {
    const refund = await feeService.processRefund(
      parseInt(req.params.id, 10),
      req.body,
      req.user.id,
      req.ip
    );
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Compensating fee refund processed and ledger adjusted.',
      data: refund,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function processReversal(req, res, next) {
  try {
    const reversal = await feeService.processReversal(
      parseInt(req.params.id, 10),
      req.body,
      req.user.id,
      req.ip
    );
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Fee payment reversal recorded and parent marked as bounced.',
      data: reversal,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function listPayments(req, res, next) {
  try {
    const { paymentMode, transactionType, status, startDate, endDate, page, limit } = req.query;
    const result = await feeService.listPayments({
      paymentMode,
      transactionType,
      status,
      startDate,
      endDate,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20
    });

    res.json({
      success: true,
      statusCode: 200,
      message: 'Fee payments transaction ledger retrieved.',
      data: result.items,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit
      },
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

// -----------------------------------------------------------------------------
// 4. REPORTS & ANALYTICS
// -----------------------------------------------------------------------------

async function getDefaulters(req, res, next) {
  try {
    const { academicYearId, semesterId, courseId, page, limit } = req.query;
    const result = await feeService.getDefaulters({
      academicYearId: academicYearId ? parseInt(academicYearId, 10) : undefined,
      semesterId: semesterId ? parseInt(semesterId, 10) : undefined,
      courseId: courseId ? parseInt(courseId, 10) : undefined,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20
    });

    res.json({
      success: true,
      statusCode: 200,
      message: 'Fee defaulter roster retrieved.',
      data: result.items,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit
      },
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getLedgerSummary(req, res, next) {
  try {
    const { academicYearId, semesterId, courseId } = req.query;
    const summary = await feeService.getLedgerSummary({
      academicYearId: academicYearId ? parseInt(academicYearId, 10) : undefined,
      semesterId: semesterId ? parseInt(semesterId, 10) : undefined,
      courseId: courseId ? parseInt(courseId, 10) : undefined
    });

    res.json({
      success: true,
      statusCode: 200,
      message: 'Institutional fee ledger summary calculated.',
      data: summary,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

module.exports = {
  listFeeStructures,
  getFeeStructure,
  createFeeStructure,
  updateFeeStructure,
  deleteFeeStructure,
  allocateFeeDue,
  getFeeDue,
  listFeeDues,
  getStudentDues,
  applyConcession,
  collectPayment,
  getPayment,
  processRefund,
  processReversal,
  listPayments,
  getDefaulters,
  getLedgerSummary
};

