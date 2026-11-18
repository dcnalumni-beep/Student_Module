/**
 * Phase 13 Verification Test Suite: Fee Structure & Double-Entry Ledger Management Subsystem
 */

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const { pool } = require('../src/config/database');
const app = require('../src/app');

const TEST_PORT = 6002;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}/api/v1`;

async function runFeeTests() {
  console.log('========================================================');
  console.log('PHASE 13: FEE STRUCTURE & DOUBLE-ENTRY LEDGER VERIFICATION');
  console.log('========================================================\n');

  const server = app.listen(TEST_PORT);

  try {
    // ------------------------------------------------------------------
    // 0. AUTHENTICATION HANDSHAKE
    // ------------------------------------------------------------------
    console.log('0. Authenticating as Administrator...');
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@institution.edu',
        password: 'Admin@2026NewPass!'
      })
    });
    const loginBody = await loginRes.json();
    if (loginRes.status !== 200 || !loginBody.data.accessToken) {
      throw new Error(`Auth failed: ${JSON.stringify(loginBody)}`);
    }
    const token = loginBody.data.accessToken;
    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    };
    console.log('✓ Administrator authenticated. Bearer token acquired.\n');

    // ------------------------------------------------------------------
    // 1. GATHER PREREQUISITES
    // ------------------------------------------------------------------
    console.log('1. Loading Subsystem Prerequisites (Course, AY, Semester, Student)...');

    // Course
    const coursesRes = await fetch(`${BASE_URL}/courses`, { headers: authHeaders });
    const courses = (await coursesRes.json()).data;
    const course = courses[0];

    // Academic Year
    const ayRes = await fetch(`${BASE_URL}/academic-years`, { headers: authHeaders });
    const academicYears = (await ayRes.json()).data;
    const academicYear = academicYears[0];

    // Semester
    const semRes = await fetch(`${BASE_URL}/semesters`, { headers: authHeaders });
    const semesters = (await semRes.json()).data;
    const semester = semesters.find(s => s.course_id === course.id) || semesters[0];

    // Students
    const studsRes = await fetch(`${BASE_URL}/students`, { headers: authHeaders });
    const students = (await studsRes.json()).data;
    const student1 = students[0];

    console.log('✓ Prerequisites Loaded:');
    console.log(`  - Course:        [${course.code}] "${course.name}" (ID: ${course.id})`);
    console.log(`  - Academic Year: [${academicYear.code}] (ID: ${academicYear.id})`);
    console.log(`  - Semester:      Term ${semester.semester_number} (ID: ${semester.id})`);
    console.log(`  - Student:       [${student1.registration_number}] (ID: ${student1.id})\n`);

    // Clean previous fee test artifacts for a fresh test run
    await pool.query('DELETE FROM fee_payments');
    await pool.query('DELETE FROM student_fee_dues');
    await pool.query('DELETE FROM fee_structures');

    // ------------------------------------------------------------------
    // TEST 1: Configure Multi-Category Fee Structure
    // ------------------------------------------------------------------
    console.log('TEST 1: Configure Multi-Category Fee Structure (POST /fees/structures)...');
    const createStructureRes = await fetch(`${BASE_URL}/fees/structures`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        courseId: course.id,
        academicYearId: academicYear.id,
        semesterId: semester.id,
        feePeriodType: 'SEMESTER_WISE',
        quotaCategory: 'GENERAL',
        tuitionFee: 65000.00,
        laboratoryFee: 12000.00,
        libraryFee: 5000.00,
        developmentFee: 8000.00,
        examinationFee: 3000.00,
        otherCharges: 1500.00
      })
    });
    const structureBody = await createStructureRes.json();
    if (createStructureRes.status !== 201 || !structureBody.data.id) {
      throw new Error(`Failed to create fee structure: ${JSON.stringify(structureBody)}`);
    }
    const feeStructure = structureBody.data;
    console.log(`✓ Fee Structure Created: ID ${feeStructure.id}`);
    console.log(`  Breakdown: Tuition: ₹${feeStructure.tuition_fee} | Lab: ₹${feeStructure.laboratory_fee} | Library: ₹${feeStructure.library_fee}`);
    console.log(`  Total Fee: ₹${feeStructure.total_fee} (Expected: 94500.00)\n`);

    if (parseFloat(feeStructure.total_fee) !== 94500.00) {
      throw new Error(`Expected total_fee to be 94500.00, got: ${feeStructure.total_fee}`);
    }

    // ------------------------------------------------------------------
    // TEST 2: Duplicate Scope Prevention Guard
    // ------------------------------------------------------------------
    console.log('TEST 2: Duplicate Scope Prevention Guard (POST /fees/structures)...');
    const duplicateRes = await fetch(`${BASE_URL}/fees/structures`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        courseId: course.id,
        academicYearId: academicYear.id,
        semesterId: semester.id,
        feePeriodType: 'SEMESTER_WISE',
        quotaCategory: 'GENERAL',
        tuitionFee: 50000.00
      })
    });
    const duplicateBody = await duplicateRes.json();
    if (duplicateRes.status !== 409) {
      throw new Error(`Expected HTTP 409 Conflict for duplicate fee structure scope, got: ${duplicateRes.status}`);
    }
    console.log(`✓ Duplicate fee structure prevented with HTTP 409: "${duplicateBody.message}"\n`);

    // ------------------------------------------------------------------
    // TEST 3: Student Fee Assessment & Concession Allocation
    // ------------------------------------------------------------------
    console.log('TEST 3: Student Fee Assessment & Concession Allocation (POST /fees/dues)...');
    const allocateDueRes = await fetch(`${BASE_URL}/fees/dues`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        studentId: student1.id,
        feeStructureId: feeStructure.id,
        academicYearId: academicYear.id,
        semesterId: semester.id,
        concessionAmount: 10000.00,
        concessionReason: 'Merit Scholarship Top 5% Rank',
        dueDate: '2026-12-15'
      })
    });
    const dueBody = await allocateDueRes.json();
    if (allocateDueRes.status !== 201 || !dueBody.data.id) {
      throw new Error(`Failed to allocate student fee due: ${JSON.stringify(dueBody)}`);
    }
    const studentDue = dueBody.data;
    console.log(`✓ Fee Due Allocated: Due ID ${studentDue.id}`);
    console.log(`  Gross: ₹${studentDue.gross_amount} | Concession: ₹${studentDue.concession_amount} (${studentDue.concession_reason})`);
    console.log(`  Net Payable: ₹${studentDue.net_payable} | Balance: ₹${studentDue.balance_amount} | Status: [${studentDue.status}]\n`);

    if (parseFloat(studentDue.net_payable) !== 84500.00 || parseFloat(studentDue.balance_amount) !== 84500.00) {
      throw new Error(`Ledger balance mismatch: expected 84500.00 net and balance, got net: ${studentDue.net_payable}, bal: ${studentDue.balance_amount}`);
    }

    // ------------------------------------------------------------------
    // TEST 4: Excessive Concession Guard
    // ------------------------------------------------------------------
    console.log('TEST 4: Excessive Concession Guard (PATCH /fees/dues/:id/concession)...');
    const excessiveConcessionRes = await fetch(`${BASE_URL}/fees/dues/${studentDue.id}/concession`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({
        concessionAmount: 120000.00, // Exceeds gross of 94500.00
        concessionReason: 'Attempted invalid full waiver'
      })
    });
    const excessiveBody = await excessiveConcessionRes.json();
    if (excessiveConcessionRes.status !== 400 && excessiveConcessionRes.status !== 422) {
      throw new Error(`Expected HTTP 400/422 for excessive concession, got: ${excessiveConcessionRes.status}`);
    }
    console.log(`✓ Excessive concession blocked with HTTP ${excessiveConcessionRes.status}: "${excessiveBody.message}"\n`);

    // ------------------------------------------------------------------
    // TEST 5: Partial Fee Collection & Double-Entry Ledger Progression
    // ------------------------------------------------------------------
    console.log('TEST 5: Partial Fee Collection & Ledger Progression (POST /fees/payments)...');
    const payment1Key = `idem-${Date.now()}-part1`;
    const payment1Res = await fetch(`${BASE_URL}/fees/payments`, {
      method: 'POST',
      headers: {
        ...authHeaders,
        'X-Idempotency-Key': payment1Key
      },
      body: JSON.stringify({
        studentFeeDueId: studentDue.id,
        amount: 40000.00,
        paymentMode: 'UPI',
        transactionReference: 'UPI/2026/89471923',
        remarks: 'Installment 1 online via UPI'
      })
    });
    const payment1Body = await payment1Res.json();
    if (payment1Res.status !== 201 || !payment1Body.data.id) {
      throw new Error(`Failed to collect fee payment: ${JSON.stringify(payment1Body)}`);
    }
    const payment1 = payment1Body.data;
    console.log(`✓ Payment Collected: ID ${payment1.id} | Receipt: [${payment1.receipt_number}]`);
    console.log(`  Amount: ₹${payment1.amount} | Mode: ${payment1.payment_mode} | Status: [${payment1.status}]`);

    // Verify student fee due balance update
    const updatedDueRes = await fetch(`${BASE_URL}/fees/dues/${studentDue.id}`, { headers: authHeaders });
    const updatedDue = (await updatedDueRes.json()).data.due;
    console.log(`✓ Updated Ledger State:`);
    console.log(`  Paid: ₹${updatedDue.paid_amount} | Remaining Balance: ₹${updatedDue.balance_amount} | Status: [${updatedDue.status}]\n`);

    if (parseFloat(updatedDue.paid_amount) !== 40000.00 || parseFloat(updatedDue.balance_amount) !== 44500.00 || updatedDue.status !== 'PARTIALLY_PAID') {
      throw new Error(`Ledger mismatch after partial payment: paid ${updatedDue.paid_amount}, bal ${updatedDue.balance_amount}, status ${updatedDue.status}`);
    }

    // ------------------------------------------------------------------
    // TEST 6: Idempotent Payment Replay Protection
    // ------------------------------------------------------------------
    console.log('TEST 6: Idempotent Payment Replay Protection (POST /fees/payments)...');
    const replayRes = await fetch(`${BASE_URL}/fees/payments`, {
      method: 'POST',
      headers: {
        ...authHeaders,
        'X-Idempotency-Key': payment1Key
      },
      body: JSON.stringify({
        studentFeeDueId: studentDue.id,
        amount: 40000.00,
        paymentMode: 'UPI',
        transactionReference: 'UPI/2026/89471923'
      })
    });
    const replayBody = await replayRes.json();
    if (replayRes.status !== 200 || !replayBody.meta.isIdempotentReplay) {
      throw new Error(`Expected HTTP 200 idempotent replay response, got: ${replayRes.status} body: ${JSON.stringify(replayBody)}`);
    }
    console.log(`✓ Idempotent replay recognized (HTTP 200). Returned existing receipt [${replayBody.data.receipt_number}] without double deduction.\n`);

    // ------------------------------------------------------------------
    // TEST 7: Over-Payment Balance Guard
    // ------------------------------------------------------------------
    console.log('TEST 7: Over-Payment Balance Guard (POST /fees/payments)...');
    const overpaymentRes = await fetch(`${BASE_URL}/fees/payments`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        studentFeeDueId: studentDue.id,
        amount: 50000.00, // Balance is only 44500.00!
        paymentMode: 'CASH'
      })
    });
    const overpaymentBody = await overpaymentRes.json();
    if (overpaymentRes.status !== 400) {
      throw new Error(`Expected HTTP 400 Bad Request for payment exceeding balance, got: ${overpaymentRes.status}`);
    }
    console.log(`✓ Overpayment blocked with HTTP 400: "${overpaymentBody.message}"\n`);

    // ------------------------------------------------------------------
    // TEST 8: Compensating Refund Workflow
    // ------------------------------------------------------------------
    console.log('TEST 8: Compensating Refund Workflow (POST /fees/payments/:id/refund)...');
    const refundRes = await fetch(`${BASE_URL}/fees/payments/${payment1.id}/refund`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        amount: 5000.00,
        reason: 'Laboratory fee partial scholarship adjustment',
        paymentMode: 'ONLINE_TRANSFER'
      })
    });
    const refundBody = await refundRes.json();
    if (refundRes.status !== 201 || !refundBody.data.id) {
      throw new Error(`Failed to process refund: ${JSON.stringify(refundBody)}`);
    }
    const refund = refundBody.data;
    console.log(`✓ Compensating Refund Processed: ID ${refund.id} | Refund Receipt: [${refund.receipt_number}]`);
    console.log(`  Refund Amount: ₹${refund.amount} | Type: [${refund.transaction_type}]`);

    // Verify adjusted due balance
    const postRefundDueRes = await fetch(`${BASE_URL}/fees/dues/${studentDue.id}`, { headers: authHeaders });
    const postRefundDue = (await postRefundDueRes.json()).data.due;
    console.log(`✓ Post-Refund Ledger State:`);
    console.log(`  Paid: ₹${postRefundDue.paid_amount} | Balance: ₹${postRefundDue.balance_amount}\n`);

    if (parseFloat(postRefundDue.paid_amount) !== 35000.00 || parseFloat(postRefundDue.balance_amount) !== 49500.00) {
      throw new Error(`Ledger balance mismatch after refund: paid ${postRefundDue.paid_amount}, bal ${postRefundDue.balance_amount}`);
    }

    // ------------------------------------------------------------------
    // TEST 9: Bounced Payment Reversal Workflow
    // ------------------------------------------------------------------
    console.log('TEST 9: Bounced Payment Reversal Workflow (POST /fees/payments/:id/reverse)...');
    const reversalRes = await fetch(`${BASE_URL}/fees/payments/${payment1.id}/reverse`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        reason: 'Bank settlement rejected / UPI chargeback clawback',
        dishonorReference: 'CHARGEBACK_REF_77192'
      })
    });
    const reversalBody = await reversalRes.json();
    if (reversalRes.status !== 201 || !reversalBody.data.id) {
      throw new Error(`Failed to process payment reversal: ${JSON.stringify(reversalBody)}`);
    }
    const reversal = reversalBody.data;
    console.log(`✓ Reversal Processed: ID ${reversal.id} | Reversal Ref: [${reversal.receipt_number}]`);
    console.log(`  Reversed Amount: ₹${reversal.amount} | Type: [${reversal.transaction_type}]`);

    // Verify parent payment is marked as BOUNCED
    const parentCheckRes = await fetch(`${BASE_URL}/fees/payments/${payment1.id}`, { headers: authHeaders });
    const parentCheck = (await parentCheckRes.json()).data;
    console.log(`  Parent Payment Status: [${parentCheck.status}] (Expected: BOUNCED)`);
    if (parentCheck.status !== 'BOUNCED') {
      throw new Error(`Expected parent payment status BOUNCED, got: ${parentCheck.status}`);
    }

    // Verify due balance rolls back
    const postReversalDueRes = await fetch(`${BASE_URL}/fees/dues/${studentDue.id}`, { headers: authHeaders });
    const postReversalDue = (await postReversalDueRes.json()).data.due;
    console.log(`✓ Post-Reversal Ledger State:`);
    console.log(`  Paid: ₹${postReversalDue.paid_amount} | Balance: ₹${postReversalDue.balance_amount} | Status: [${postReversalDue.status}]\n`);

    if (parseFloat(postReversalDue.paid_amount) !== 0.00 || parseFloat(postReversalDue.balance_amount) !== 84500.00) {
      throw new Error(`Ledger mismatch after reversal: paid ${postReversalDue.paid_amount}, bal ${postReversalDue.balance_amount}`);
    }

    // ------------------------------------------------------------------
    // TEST 10: Institutional Defaulters Roster & Financial Ledger Analytics
    // ------------------------------------------------------------------
    console.log('TEST 10: Institutional Defaulters Roster & Ledger Analytics...');
    // Mark due date to past so it appears in defaulters
    await pool.query('UPDATE student_fee_dues SET due_date = "2026-01-01", status = "OVERDUE" WHERE id = ?', [studentDue.id]);

    const defaultersRes = await fetch(`${BASE_URL}/fees/defaulters`, { headers: authHeaders });
    const defaultersBody = await defaultersRes.json();
    if (defaultersRes.status !== 200 || !defaultersBody.data) {
      throw new Error(`Failed to fetch defaulters roster: ${JSON.stringify(defaultersBody)}`);
    }
    console.log(`✓ Fee Defaulters Roster: Found ${defaultersBody.pagination.total} defaulter(s).`);
    const defaulter = defaultersBody.data.find(d => d.student_id === student1.id);
    if (!defaulter) {
      throw new Error(`Student ${student1.registration_number} not found in defaulters roster.`);
    }
    console.log(`  - Student: [${defaulter.registration_number}] ${defaulter.first_name} ${defaulter.last_name}`);
    console.log(`    Outstanding Balance: ₹${defaulter.balance_amount} | Days Overdue: ${defaulter.days_overdue}`);

    // Summary analytics
    const summaryRes = await fetch(`${BASE_URL}/fees/summary`, { headers: authHeaders });
    const summaryBody = await summaryRes.json();
    const summary = summaryBody.data;
    console.log(`✓ Institutional Financial Summary:`);
    console.log(`  - Total Assessed Gross: ₹${summary.total_gross_amount}`);
    console.log(`  - Total Concessions:    ₹${summary.total_concession_amount}`);
    console.log(`  - Total Net Payable:    ₹${summary.total_net_payable}`);
    console.log(`  - Total Collected:      ₹${summary.total_paid_amount}`);
    console.log(`  - Outstanding Balance:  ₹${summary.total_balance_amount}`);
    console.log(`  - Collection Rate:      ${summary.collectionRatePercent}%\n`);

    // Verify audit logs
    const [auditLogs] = await pool.query(
      `SELECT action, entity_type, entity_id, created_at 
       FROM audit_logs 
       WHERE action LIKE 'FEE_%' 
       ORDER BY id DESC 
       LIMIT 6;`
    );
    console.log(`✓ Found ${auditLogs.length} recent Fee Audit Logs:`);
    auditLogs.forEach(log => {
      console.log(`  - [${log.action}] on ${log.entity_type} (ID: ${log.entity_id}) at ${log.created_at}`);
    });

    console.log('\n========================================================');
    console.log('ALL PHASE 13 VERIFICATION TESTS PASSED SUCCESSFULLY (10/10)!');
    console.log('========================================================\n');

  } catch (error) {
    console.error('\n❌ PHASE 13 VERIFICATION FAILED:');
    console.error(error);
    process.exitCode = 1;
  } finally {
    server.close();
  }
}

runFeeTests().then(() => {
  pool.end();
});

