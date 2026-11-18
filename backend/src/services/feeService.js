/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Fee Management & Double-Entry Ledger Service
 *
 * Implements business logic, non-negative monetary constraints,
 * double-entry ledger balance updates, idempotency, compensating refunds/reversals,
 * and immutable audit logging.
 */

const Decimal = require('decimal.js');
const feeStructureRepository = require('../repositories/feeStructureRepository');
const studentFeeDueRepository = require('../repositories/studentFeeDueRepository');
const feePaymentRepository = require('../repositories/feePaymentRepository');
const studentRepository = require('../repositories/studentRepository');
const courseRepository = require('../repositories/courseRepository');
const academicRepository = require('../repositories/academicRepository');
const auditRepository = require('../repositories/auditRepository');
const { withTransaction } = require('../config/database');
const { BadRequestError, NotFoundError, ConflictError } = require('../utils/errors');

/**
 * Generate a high-entropy unique receipt or adjustment number.
 *
 * @param {'REC' | 'REF' | 'REV'} prefix
 * @returns {string} E.g. REC-2026-847291-3829
 */
function generateReceiptNumber(prefix = 'REC') {
  const year = new Date().getFullYear();
  const timeSlice = Date.now().toString().slice(-6);
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${year}-${timeSlice}-${randomSuffix}`;
}

// -----------------------------------------------------------------------------
// 1. FEE STRUCTURES
// -----------------------------------------------------------------------------

async function createFeeStructure(data, actorUserId, ipAddress = '127.0.0.1') {
  const course = await courseRepository.findById(data.courseId);
  if (!course) throw new NotFoundError('Course');

  const ay = await academicRepository.findAcademicYearById(data.academicYearId);
  if (!ay) throw new NotFoundError('Academic Year');

  if (data.semesterId) {
    const sem = await academicRepository.findSemesterById(data.semesterId);
    if (!sem) throw new NotFoundError('Semester');
  }

  // Check unique schedule scope
  const existing = await feeStructureRepository.findByScope({
    courseId: data.courseId,
    academicYearId: data.academicYearId,
    semesterId: data.semesterId,
    quotaCategory: data.quotaCategory,
    feePeriodType: data.feePeriodType
  });

  if (existing) {
    throw new ConflictError(
      `A fee structure already exists for Course [${course.code}], Academic Year [${ay.code}], Term, and Quota [${data.quotaCategory}].`
    );
  }

  // Exact decimal sum for total fee
  const tuition = new Decimal(data.tuitionFee || 0);
  const lab = new Decimal(data.laboratoryFee || 0);
  const library = new Decimal(data.libraryFee || 0);
  const dev = new Decimal(data.developmentFee || 0);
  const exam = new Decimal(data.examinationFee || 0);
  const other = new Decimal(data.otherCharges || 0);

  const totalFee = tuition.plus(lab).plus(library).plus(dev).plus(exam).plus(other);
  if (totalFee.lte(0)) {
    throw new BadRequestError('Total fee amount must be strictly positive.');
  }

  const payload = {
    ...data,
    tuitionFee: tuition.toFixed(2),
    laboratoryFee: lab.toFixed(2),
    libraryFee: library.toFixed(2),
    developmentFee: dev.toFixed(2),
    examinationFee: exam.toFixed(2),
    otherCharges: other.toFixed(2),
    totalFee: totalFee.toFixed(2)
  };

  const id = await feeStructureRepository.create(payload);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'FEE_STRUCTURE_CREATE',
    entityType: 'FEE_STRUCTURE',
    entityId: id,
    ipAddress,
    details: {
      courseId: data.courseId,
      academicYearId: data.academicYearId,
      semesterId: data.semesterId,
      quotaCategory: data.quotaCategory,
      totalFee: totalFee.toFixed(2)
    }
  });

  return await feeStructureRepository.findById(id);
}

async function getFeeStructureById(id) {
  const structure = await feeStructureRepository.findById(id);
  if (!structure) throw new NotFoundError('Fee Structure');
  return structure;
}

async function listFeeStructures(filter) {
  return await feeStructureRepository.list(filter);
}

async function updateFeeStructure(id, data, actorUserId, ipAddress = '127.0.0.1') {
  const structure = await feeStructureRepository.findById(id);
  if (!structure) throw new NotFoundError('Fee Structure');

  const tuition = new Decimal(data.tuitionFee !== undefined ? data.tuitionFee : structure.tuition_fee);
  const lab = new Decimal(data.laboratoryFee !== undefined ? data.laboratoryFee : structure.laboratory_fee);
  const library = new Decimal(data.libraryFee !== undefined ? data.libraryFee : structure.library_fee);
  const dev = new Decimal(data.developmentFee !== undefined ? data.developmentFee : structure.development_fee);
  const exam = new Decimal(data.examinationFee !== undefined ? data.examinationFee : structure.examination_fee);
  const other = new Decimal(data.otherCharges !== undefined ? data.otherCharges : structure.other_charges);

  const totalFee = tuition.plus(lab).plus(library).plus(dev).plus(exam).plus(other);
  if (totalFee.lte(0)) {
    throw new BadRequestError('Total fee amount must be strictly positive.');
  }

  const payload = {
    tuitionFee: tuition.toFixed(2),
    laboratoryFee: lab.toFixed(2),
    libraryFee: library.toFixed(2),
    developmentFee: dev.toFixed(2),
    examinationFee: exam.toFixed(2),
    otherCharges: other.toFixed(2),
    totalFee: totalFee.toFixed(2)
  };

  await feeStructureRepository.update(id, payload);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'FEE_STRUCTURE_UPDATE',
    entityType: 'FEE_STRUCTURE',
    entityId: id,
    ipAddress,
    details: { totalFee: totalFee.toFixed(2) }
  });

  return await feeStructureRepository.findById(id);
}

async function deleteFeeStructure(id, actorUserId, ipAddress = '127.0.0.1') {
  const structure = await feeStructureRepository.findById(id);
  if (!structure) throw new NotFoundError('Fee Structure');

  const hasDues = await feeStructureRepository.hasLinkedDues(id);
  if (hasDues) {
    throw new ConflictError('Cannot delete fee structure with linked student fee dues.');
  }

  await feeStructureRepository.remove(id);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'FEE_STRUCTURE_DELETE',
    entityType: 'FEE_STRUCTURE',
    entityId: id,
    ipAddress,
    details: { totalFee: structure.total_fee }
  });

  return { message: 'Fee structure deleted successfully.' };
}

// -----------------------------------------------------------------------------
// 2. STUDENT FEE DUES (ALLOCATIONS & CONCESSIONS)
// -----------------------------------------------------------------------------

async function allocateFeeDue(data, actorUserId, ipAddress = '127.0.0.1') {
  const student = await studentRepository.findById(data.studentId);
  if (!student) throw new NotFoundError('Student');

  const structure = await feeStructureRepository.findById(data.feeStructureId);
  if (!structure) throw new NotFoundError('Fee Structure');

  const ay = await academicRepository.findAcademicYearById(data.academicYearId);
  if (!ay) throw new NotFoundError('Academic Year');

  if (data.semesterId) {
    const sem = await academicRepository.findSemesterById(data.semesterId);
    if (!sem) throw new NotFoundError('Semester');
  }

  // Prevent duplicate fee assessment for the same student, term, and structure
  const existing = await studentFeeDueRepository.findByStudentAndTerm(
    data.studentId,
    data.academicYearId,
    data.semesterId,
    data.feeStructureId
  );
  if (existing) {
    throw new ConflictError(
      `Student [${student.registration_number}] already has a fee due assigned for this term (Due ID: ${existing.id}).`
    );
  }

  const grossAmount = new Decimal(structure.total_fee);
  const concessionAmount = new Decimal(data.concessionAmount || 0);

  if (concessionAmount.gt(grossAmount)) {
    throw new BadRequestError(
      `Concession amount (${concessionAmount.toFixed(2)}) cannot exceed gross fee amount (${grossAmount.toFixed(2)}).`
    );
  }

  const netPayable = grossAmount.minus(concessionAmount);
  const balanceAmount = netPayable;
  const paidAmount = new Decimal(0);

  // Status computation
  const isPastDue = new Date(data.dueDate) < new Date(new Date().toDateString());
  let status = 'UNPAID';
  if (balanceAmount.isZero()) {
    status = 'PAID';
  } else if (isPastDue) {
    status = 'OVERDUE';
  }

  const payload = {
    studentId: data.studentId,
    feeStructureId: data.feeStructureId,
    academicYearId: data.academicYearId,
    semesterId: data.semesterId,
    grossAmount: grossAmount.toFixed(2),
    concessionAmount: concessionAmount.toFixed(2),
    concessionReason: data.concessionReason || null,
    netPayable: netPayable.toFixed(2),
    paidAmount: paidAmount.toFixed(2),
    balanceAmount: balanceAmount.toFixed(2),
    dueDate: data.dueDate,
    status
  };

  const dueId = await studentFeeDueRepository.create(payload);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'FEE_DUE_ALLOCATE',
    entityType: 'STUDENT_FEE_DUE',
    entityId: dueId,
    ipAddress,
    details: {
      studentId: data.studentId,
      grossAmount: grossAmount.toFixed(2),
      concessionAmount: concessionAmount.toFixed(2),
      netPayable: netPayable.toFixed(2)
    }
  });

  return await studentFeeDueRepository.findById(dueId);
}

async function getFeeDueById(id) {
  const due = await studentFeeDueRepository.findById(id);
  if (!due) throw new NotFoundError('Student Fee Due');
  const transactions = await feePaymentRepository.listByDueId(id);
  return {
    due,
    transactions
  };
}

async function getStudentDues(studentId) {
  const student = await studentRepository.findById(studentId);
  if (!student) throw new NotFoundError('Student');

  const dues = await studentFeeDueRepository.listByStudent(studentId);
  const duesWithTransactions = await Promise.all(
    dues.map(async (due) => {
      const transactions = await feePaymentRepository.listByDueId(due.id);
      return {
        ...due,
        transactions
      };
    })
  );

  let cumulativeGross = new Decimal(0);
  let cumulativeConcession = new Decimal(0);
  let cumulativeNet = new Decimal(0);
  let cumulativePaid = new Decimal(0);
  let cumulativeBalance = new Decimal(0);

  dues.forEach((d) => {
    cumulativeGross = cumulativeGross.plus(new Decimal(d.gross_amount));
    cumulativeConcession = cumulativeConcession.plus(new Decimal(d.concession_amount));
    cumulativeNet = cumulativeNet.plus(new Decimal(d.net_payable));
    cumulativePaid = cumulativePaid.plus(new Decimal(d.paid_amount));
    cumulativeBalance = cumulativeBalance.plus(new Decimal(d.balance_amount));
  });

  return {
    student: {
      id: student.id,
      registrationNumber: student.registration_number,
      fullName: `${student.first_name} ${student.last_name}`,
      email: student.email
    },
    summary: {
      totalAssessments: dues.length,
      cumulativeGross: cumulativeGross.toFixed(2),
      cumulativeConcession: cumulativeConcession.toFixed(2),
      cumulativeNet: cumulativeNet.toFixed(2),
      cumulativePaid: cumulativePaid.toFixed(2),
      cumulativeBalance: cumulativeBalance.toFixed(2)
    },
    dues: duesWithTransactions
  };
}

async function listFeeDues(filter) {
  return await studentFeeDueRepository.list(filter);
}

async function applyConcession(dueId, data, actorUserId, ipAddress = '127.0.0.1') {
  const due = await studentFeeDueRepository.findById(dueId);
  if (!due) throw new NotFoundError('Student Fee Due');

  const gross = new Decimal(due.gross_amount);
  const newConcession = new Decimal(data.concessionAmount);

  if (newConcession.gt(gross)) {
    throw new BadRequestError(
      `Concession amount (${newConcession.toFixed(2)}) cannot exceed gross fee (${gross.toFixed(2)}).`
    );
  }

  const newNetPayable = gross.minus(newConcession);
  const currentPaid = new Decimal(due.paid_amount);

  if (newNetPayable.lt(currentPaid)) {
    throw new BadRequestError(
      `Concession produces net payable (${newNetPayable.toFixed(2)}) less than already paid amount (${currentPaid.toFixed(2)}). Process refund first.`
    );
  }

  const newBalance = newNetPayable.minus(currentPaid);

  let newStatus = 'PARTIALLY_PAID';
  if (newBalance.isZero()) {
    newStatus = 'PAID';
  } else if (currentPaid.isZero()) {
    const isPastDue = new Date(due.due_date) < new Date(new Date().toDateString());
    newStatus = isPastDue ? 'OVERDUE' : 'UNPAID';
  }

  const payload = {
    concessionAmount: newConcession.toFixed(2),
    concessionReason: data.concessionReason,
    netPayable: newNetPayable.toFixed(2),
    balanceAmount: newBalance.toFixed(2),
    status: newStatus
  };

  await studentFeeDueRepository.updateConcession(dueId, payload);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'FEE_CONCESSION_APPLY',
    entityType: 'STUDENT_FEE_DUE',
    entityId: dueId,
    ipAddress,
    details: {
      previousConcession: due.concession_amount,
      newConcession: newConcession.toFixed(2),
      reason: data.concessionReason,
      newBalance: newBalance.toFixed(2)
    }
  });

  return await studentFeeDueRepository.findById(dueId);
}

// -----------------------------------------------------------------------------
// 3. FEE PAYMENTS, REFUNDS & REVERSALS (DOUBLE-ENTRY LEDGER ENGINE)
// -----------------------------------------------------------------------------

async function collectPayment(data, actorUserId, ipAddress = '127.0.0.1') {
  // Idempotency check: if already processed, return existing payment
  if (data.idempotencyKey) {
    const existingPayment = await feePaymentRepository.findByIdempotencyKey(data.idempotencyKey);
    if (existingPayment) {
      return {
        payment: existingPayment,
        isIdempotentReplay: true
      };
    }
  }

  return await withTransaction(async (connection) => {
    const due = await studentFeeDueRepository.findById(data.studentFeeDueId, connection);
    if (!due) throw new NotFoundError('Student Fee Due');

    if (due.status === 'PAID') {
      throw new BadRequestError('This fee assessment has already been fully paid.');
    }

    const paymentAmount = new Decimal(data.amount);
    if (paymentAmount.lte(0)) {
      throw new BadRequestError('Payment amount must be greater than zero.');
    }

    const currentBalance = new Decimal(due.balance_amount);
    if (paymentAmount.gt(currentBalance)) {
      throw new BadRequestError(
        `Payment amount (${paymentAmount.toFixed(2)}) exceeds outstanding balance (${currentBalance.toFixed(2)}).`
      );
    }

    const receiptNumber = generateReceiptNumber('REC');
    const paymentId = await feePaymentRepository.create(
      {
        studentFeeDueId: data.studentFeeDueId,
        parentPaymentId: null,
        idempotencyKey: data.idempotencyKey || null,
        receiptNumber,
        transactionType: 'PAYMENT',
        amount: paymentAmount.toFixed(2),
        paymentDate: new Date(),
        paymentMode: data.paymentMode,
        transactionReference: data.transactionReference || null,
        receivedByUserId: actorUserId,
        status: 'SUCCESS',
        remarks: data.remarks || null
      },
      connection
    );

    const currentPaid = new Decimal(due.paid_amount);
    const newPaid = currentPaid.plus(paymentAmount);
    const newBalance = currentBalance.minus(paymentAmount);

    let newStatus = 'PARTIALLY_PAID';
    if (newBalance.isZero()) {
      newStatus = 'PAID';
    }

    await studentFeeDueRepository.updatePaymentProgress(
      due.id,
      {
        paidAmount: newPaid.toFixed(2),
        balanceAmount: newBalance.toFixed(2),
        status: newStatus
      },
      connection
    );

    await auditRepository.recordAudit({
      userId: actorUserId,
      action: 'FEE_PAYMENT_COLLECT',
      entityType: 'FEE_PAYMENT',
      entityId: paymentId,
      ipAddress,
      details: {
        receiptNumber,
        amount: paymentAmount.toFixed(2),
        paymentMode: data.paymentMode,
        dueId: due.id,
        newBalance: newBalance.toFixed(2)
      }
    });

    const createdPayment = await feePaymentRepository.findById(paymentId, connection);
    return {
      payment: createdPayment,
      isIdempotentReplay: false
    };
  });
}

async function processRefund(paymentId, data, actorUserId, ipAddress = '127.0.0.1') {
  return await withTransaction(async (connection) => {
    const parentPayment = await feePaymentRepository.findById(paymentId, connection);
    if (!parentPayment) throw new NotFoundError('Fee Payment');

    if (parentPayment.transaction_type !== 'PAYMENT') {
      throw new BadRequestError('Only primary payment transactions can be refunded.');
    }
    if (parentPayment.status !== 'SUCCESS') {
      throw new BadRequestError('Cannot refund an unsuccessful or bounced payment.');
    }

    const refundedTotalStr = await feePaymentRepository.getRefundedTotal(parentPayment.id, connection);
    const originalAmount = new Decimal(parentPayment.amount);
    const alreadyRefunded = new Decimal(refundedTotalStr);
    const maxRefundable = originalAmount.minus(alreadyRefunded);

    const refundAmount = new Decimal(data.amount);
    if (refundAmount.lte(0)) {
      throw new BadRequestError('Refund amount must be greater than zero.');
    }
    if (refundAmount.gt(maxRefundable)) {
      throw new BadRequestError(
        `Refund amount (${refundAmount.toFixed(2)}) exceeds maximum refundable amount (${maxRefundable.toFixed(2)}).`
      );
    }

    const due = await studentFeeDueRepository.findById(parentPayment.student_fee_due_id, connection);
    if (!due) throw new NotFoundError('Student Fee Due');

    const refundReceipt = generateReceiptNumber('REF');
    const refundRecordId = await feePaymentRepository.create(
      {
        studentFeeDueId: due.id,
        parentPaymentId: parentPayment.id,
        receiptNumber: refundReceipt,
        transactionType: 'REFUND',
        amount: refundAmount.toFixed(2),
        paymentDate: new Date(),
        paymentMode: data.paymentMode || 'ONLINE_TRANSFER',
        transactionReference: data.reason,
        receivedByUserId: actorUserId,
        status: 'SUCCESS',
        remarks: `Refund issued for Receipt [${parentPayment.receipt_number}]: ${data.reason}`
      },
      connection
    );

    // Adjust ledger balance
    const currentPaid = new Decimal(due.paid_amount);
    const currentBalance = new Decimal(due.balance_amount);
    const newPaid = currentPaid.minus(refundAmount);
    const newBalance = currentBalance.plus(refundAmount);

    let newStatus = 'PARTIALLY_PAID';
    if (newPaid.isZero()) {
      const isPastDue = new Date(due.due_date) < new Date(new Date().toDateString());
      newStatus = isPastDue ? 'OVERDUE' : 'UNPAID';
    }

    await studentFeeDueRepository.updatePaymentProgress(
      due.id,
      {
        paidAmount: newPaid.toFixed(2),
        balanceAmount: newBalance.toFixed(2),
        status: newStatus
      },
      connection
    );

    await auditRepository.recordAudit({
      userId: actorUserId,
      action: 'FEE_REFUND_PROCESS',
      entityType: 'FEE_PAYMENT',
      entityId: refundRecordId,
      ipAddress,
      details: {
        parentReceiptNumber: parentPayment.receipt_number,
        refundReceipt,
        refundAmount: refundAmount.toFixed(2),
        reason: data.reason
      }
    });

    return await feePaymentRepository.findById(refundRecordId, connection);
  });
}

async function processReversal(paymentId, data, actorUserId, ipAddress = '127.0.0.1') {
  return await withTransaction(async (connection) => {
    const parentPayment = await feePaymentRepository.findById(paymentId, connection);
    if (!parentPayment) throw new NotFoundError('Fee Payment');

    if (parentPayment.transaction_type !== 'PAYMENT') {
      throw new BadRequestError('Only primary payment transactions can be reversed.');
    }
    if (parentPayment.status === 'BOUNCED') {
      throw new BadRequestError('This payment has already been marked as bounced / reversed.');
    }

    const hasReversal = await feePaymentRepository.hasActiveReversal(parentPayment.id, connection);
    if (hasReversal) {
      throw new ConflictError('A compensating reversal transaction has already been recorded for this payment.');
    }

    const refundedTotalStr = await feePaymentRepository.getRefundedTotal(parentPayment.id, connection);
    const originalAmount = new Decimal(parentPayment.amount);
    const alreadyRefunded = new Decimal(refundedTotalStr);
    const reversalAmount = originalAmount.minus(alreadyRefunded);

    if (reversalAmount.lte(0)) {
      throw new BadRequestError('Payment has already been fully refunded; reversal is not applicable.');
    }

    const due = await studentFeeDueRepository.findById(parentPayment.student_fee_due_id, connection);
    if (!due) throw new NotFoundError('Student Fee Due');

    const reversalReceipt = generateReceiptNumber('REV');
    const reversalRecordId = await feePaymentRepository.create(
      {
        studentFeeDueId: due.id,
        parentPaymentId: parentPayment.id,
        receiptNumber: reversalReceipt,
        transactionType: 'REVERSAL',
        amount: reversalAmount.toFixed(2),
        paymentDate: new Date(),
        paymentMode: parentPayment.payment_mode,
        transactionReference: data.dishonorReference || 'CHEQUE_DISHONOR',
        receivedByUserId: actorUserId,
        status: 'SUCCESS',
        remarks: `Reversal / Dishonor of Receipt [${parentPayment.receipt_number}]: ${data.reason}`
      },
      connection
    );

    // Mark parent payment as BOUNCED
    await feePaymentRepository.updateStatus(
      parentPayment.id,
      'BOUNCED',
      `Reversed via [${reversalReceipt}]: ${data.reason}`,
      connection
    );

    // Adjust ledger balance
    const currentPaid = new Decimal(due.paid_amount);
    const currentBalance = new Decimal(due.balance_amount);
    const newPaid = currentPaid.minus(reversalAmount);
    const newBalance = currentBalance.plus(reversalAmount);

    let newStatus = 'PARTIALLY_PAID';
    if (newPaid.isZero()) {
      const isPastDue = new Date(due.due_date) < new Date(new Date().toDateString());
      newStatus = isPastDue ? 'OVERDUE' : 'UNPAID';
    }

    await studentFeeDueRepository.updatePaymentProgress(
      due.id,
      {
        paidAmount: newPaid.toFixed(2),
        balanceAmount: newBalance.toFixed(2),
        status: newStatus
      },
      connection
    );

    await auditRepository.recordAudit({
      userId: actorUserId,
      action: 'FEE_REVERSAL_PROCESS',
      entityType: 'FEE_PAYMENT',
      entityId: reversalRecordId,
      ipAddress,
      details: {
        parentReceiptNumber: parentPayment.receipt_number,
        reversalReceipt,
        reversalAmount: reversalAmount.toFixed(2),
        reason: data.reason
      }
    });

    return await feePaymentRepository.findById(reversalRecordId, connection);
  });
}

// -----------------------------------------------------------------------------
// 4. REPORTS & ANALYTICS
// -----------------------------------------------------------------------------

async function getDefaulters(filter) {
  return await studentFeeDueRepository.findDefaulters(filter);
}

async function getLedgerSummary(filter) {
  const summary = await studentFeeDueRepository.getLedgerSummary(filter);
  const net = new Decimal(summary.total_net_payable);
  const paid = new Decimal(summary.total_paid_amount);

  let collectionRate = 0.0;
  if (net.gt(0)) {
    collectionRate = parseFloat(paid.dividedBy(net).times(100).toFixed(2));
  }

  return {
    ...summary,
    collectionRatePercent: collectionRate
  };
}

async function getPaymentById(id) {
  const payment = await feePaymentRepository.findById(id);
  if (!payment) throw new NotFoundError('Fee Payment');
  return payment;
}

async function listPayments(filter) {
  return await feePaymentRepository.list(filter);
}

module.exports = {
  createFeeStructure,
  getFeeStructureById,
  listFeeStructures,
  updateFeeStructure,
  deleteFeeStructure,
  allocateFeeDue,
  getFeeDueById,
  getStudentDues,
  listFeeDues,
  applyConcession,
  collectPayment,
  processRefund,
  processReversal,
  getDefaulters,
  getLedgerSummary,
  getPaymentById,
  listPayments
};

