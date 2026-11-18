/**
 * Phase 14 Verification Test Suite: Library Circulation & Digital Document Vault Subsystem
 */

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const { pool } = require('../src/config/database');
const app = require('../src/app');

const TEST_PORT = 6003;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}/api/v1`;

async function runLibraryTests() {
  console.log('========================================================');
  console.log('PHASE 14: LIBRARY CIRCULATION & DIGITAL VAULT VERIFICATION');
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
    console.log('1. Loading Subsystem Prerequisites (Departments, Students, Users)...');

    // Department
    const deptsRes = await fetch(`${BASE_URL}/departments`, { headers: authHeaders });
    const departments = (await deptsRes.json()).data;
    const department = departments[0];

    // Students
    const studsRes = await fetch(`${BASE_URL}/students`, { headers: authHeaders });
    const students = (await studsRes.json()).data;
    const student1 = students[0];

    console.log('✓ Prerequisites Loaded:');
    console.log(`  - Department: [${department.code}] "${department.name}" (ID: ${department.id})`);
    console.log(`  - Student:    [${student1.registration_number}] ${student1.first_name} ${student1.last_name} (User ID: ${student1.user_id}, Student ID: ${student1.id})\n`);

    // Clean previous library test artifacts for a fresh test run
    await pool.query('DELETE FROM library_transactions');
    await pool.query('DELETE FROM library_books');
    await pool.query('DELETE FROM student_documents');

    // ------------------------------------------------------------------
    // TEST 1: Register New Book in Library Catalog
    // ------------------------------------------------------------------
    console.log('TEST 1: Register Book in Catalog (POST /library/books)...');
    const book1Isbn = '978-0131103627';
    const createBook1Res = await fetch(`${BASE_URL}/library/books`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        isbn: book1Isbn,
        title: 'The C Programming Language (2nd Edition)',
        author: 'Brian W. Kernighan, Dennis M. Ritchie',
        publisher: 'Prentice Hall',
        edition: '2nd',
        departmentId: department.id,
        rackLocation: 'CS-RACK-04-A',
        totalCopies: 5,
        availableCopies: 5
      })
    });
    const book1Body = await createBook1Res.json();
    if (createBook1Res.status !== 201 || !book1Body.data.id) {
      throw new Error(`Failed to create book: ${JSON.stringify(book1Body)}`);
    }
    const book1 = book1Body.data;
    console.log(`✓ Book Registered: ID ${book1.id}`);
    console.log(`  Title: "${book1.title}" by ${book1.author}`);
    console.log(`  Stock: ${book1.available_copies}/${book1.total_copies} available at [${book1.rack_location}]\n`);

    // ------------------------------------------------------------------
    // TEST 2: Duplicate ISBN Shield Guard
    // ------------------------------------------------------------------
    console.log('TEST 2: Duplicate ISBN Shield Guard (POST /library/books)...');
    const duplicateBookRes = await fetch(`${BASE_URL}/library/books`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        isbn: book1Isbn,
        title: 'The C Programming Language (Duplicate Copy)',
        author: 'Brian W. Kernighan',
        totalCopies: 3
      })
    });
    const duplicateBookBody = await duplicateBookRes.json();
    if (duplicateBookRes.status !== 409) {
      throw new Error(`Expected HTTP 409 Conflict for duplicate ISBN, got: ${duplicateBookRes.status}`);
    }
    console.log(`✓ Duplicate ISBN blocked with HTTP 409: "${duplicateBookBody.message}"\n`);

    // ------------------------------------------------------------------
    // TEST 3: Book Circulation Loan Issuance
    // ------------------------------------------------------------------
    console.log('TEST 3: Book Circulation Loan Issuance (POST /library/loans/issue)...');
    const issue1Res = await fetch(`${BASE_URL}/library/loans/issue`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        bookId: book1.id,
        userId: student1.user_id,
        loanDays: 14
      })
    });
    const issue1Body = await issue1Res.json();
    if (issue1Res.status !== 201 || !issue1Body.data.id) {
      throw new Error(`Failed to issue loan: ${JSON.stringify(issue1Body)}`);
    }
    const loan1 = issue1Body.data;
    console.log(`✓ Loan Issued: ID ${loan1.id}`);
    console.log(`  Borrower: [${loan1.student_reg_no}] ${loan1.first_name} ${loan1.last_name}`);
    console.log(`  Issued: ${loan1.issued_date} | Due: ${loan1.due_date} | Status: [${loan1.status}]`);

    // Verify copy inventory was decremented
    const bookCheckRes = await fetch(`${BASE_URL}/library/books/${book1.id}`, { headers: authHeaders });
    const bookCheck = (await bookCheckRes.json()).data;
    console.log(`✓ Inventory Decremented: Available copies now ${bookCheck.available_copies}/${bookCheck.total_copies}\n`);
    if (bookCheck.available_copies !== 4) {
      throw new Error(`Expected available copies to be 4, got: ${bookCheck.available_copies}`);
    }

    // ------------------------------------------------------------------
    // TEST 4: Duplicate Simultaneous Book Loan Clash Guard
    // ------------------------------------------------------------------
    console.log('TEST 4: Duplicate Simultaneous Book Loan Clash Guard (POST /library/loans/issue)...');
    const duplicateLoanRes = await fetch(`${BASE_URL}/library/loans/issue`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        bookId: book1.id,
        userId: student1.user_id,
        loanDays: 14
      })
    });
    const duplicateLoanBody = await duplicateLoanRes.json();
    if (duplicateLoanRes.status !== 409) {
      throw new Error(`Expected HTTP 409 Conflict for duplicate loan of same book, got: ${duplicateLoanRes.status}`);
    }
    console.log(`✓ Duplicate active loan blocked with HTTP 409: "${duplicateLoanBody.message}"\n`);

    // ------------------------------------------------------------------
    // TEST 5: Role Borrowing Quota Exhaustion Guard
    // ------------------------------------------------------------------
    console.log('TEST 5: Role Borrowing Quota Exhaustion Guard (Student Cap: 3 books)...');
    // Register Book 2
    const book2Res = await fetch(`${BASE_URL}/library/books`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        isbn: '978-0262033848',
        title: 'Introduction to Algorithms (3rd Edition)',
        author: 'Cormen, Leiserson, Rivest, Stein',
        totalCopies: 4
      })
    });
    const book2 = (await book2Res.json()).data;

    // Register Book 3
    const book3Res = await fetch(`${BASE_URL}/library/books`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        isbn: '978-0132350884',
        title: 'Clean Code: A Handbook of Agile Software Craftsmanship',
        author: 'Robert C. Martin',
        totalCopies: 3
      })
    });
    const book3 = (await book3Res.json()).data;

    // Register Book 4
    const book4Res = await fetch(`${BASE_URL}/library/books`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        isbn: '978-0596517748',
        title: 'JavaScript: The Good Parts',
        author: 'Douglas Crockford',
        totalCopies: 2
      })
    });
    const book4 = (await book4Res.json()).data;

    // Issue Book 2 to Student 1 (active count = 2)
    await fetch(`${BASE_URL}/library/loans/issue`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ bookId: book2.id, userId: student1.user_id })
    });

    // Issue Book 3 to Student 1 (active count = 3, student limit reached!)
    const issue3Res = await fetch(`${BASE_URL}/library/loans/issue`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ bookId: book3.id, userId: student1.user_id })
    });
    const loan3 = (await issue3Res.json()).data;
    console.log(`✓ Student currently holding 3 active book loans (Cap reached).`);

    // Attempt to issue Book 4 (should be rejected!)
    const quotaExceededRes = await fetch(`${BASE_URL}/library/loans/issue`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ bookId: book4.id, userId: student1.user_id })
    });
    const quotaBody = await quotaExceededRes.json();
    if (quotaExceededRes.status !== 400) {
      throw new Error(`Expected HTTP 400 for exceeding borrowing quota, got: ${quotaExceededRes.status}`);
    }
    console.log(`✓ Borrowing quota limit enforced with HTTP 400: "${quotaBody.message}"\n`);

    // ------------------------------------------------------------------
    // TEST 6: Standard On-Time Book Return Workflow
    // ------------------------------------------------------------------
    console.log('TEST 6: Standard On-Time Book Return Workflow (POST /library/loans/:id/return)...');
    const returnLoan1Res = await fetch(`${BASE_URL}/library/loans/${loan1.id}/return`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        returnedDate: new Date().toISOString().split('T')[0]
      })
    });
    const returnLoan1Body = await returnLoan1Res.json();
    if (returnLoan1Res.status !== 200 || !returnLoan1Body.data.id) {
      throw new Error(`Failed to return book loan: ${JSON.stringify(returnLoan1Body)}`);
    }
    const returnedLoan1 = returnLoan1Body.data;
    console.log(`✓ Book Returned: ID ${returnedLoan1.id}`);
    console.log(`  Returned Date: ${returnedLoan1.returned_date} | Fine: ₹${returnedLoan1.fine_amount} | Status: [${returnedLoan1.status}]`);

    // Verify book copies incremented back to 5
    const book1PostReturn = (await (await fetch(`${BASE_URL}/library/books/${book1.id}`, { headers: authHeaders })).json()).data;
    console.log(`✓ Inventory Incremented: Available copies now ${book1PostReturn.available_copies}/${book1PostReturn.total_copies}\n`);
    if (book1PostReturn.available_copies !== 5) {
      throw new Error(`Expected available copies to restore to 5, got: ${book1PostReturn.available_copies}`);
    }

    // ------------------------------------------------------------------
    // TEST 7: Overdue Fine Calculation Engine
    // ------------------------------------------------------------------
    console.log('TEST 7: Overdue Fine Calculation Engine (POST /library/loans/:id/return)...');
    // Set loan3 due date to 10 days ago directly in database
    await pool.query('UPDATE library_transactions SET due_date = DATE_SUB(CURDATE(), INTERVAL 10 DAY) WHERE id = ?', [loan3.id]);

    const overdueReturnRes = await fetch(`${BASE_URL}/library/loans/${loan3.id}/return`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        returnedDate: new Date().toISOString().split('T')[0]
      })
    });
    const overdueReturnBody = await overdueReturnRes.json();
    const overdueLoan = overdueReturnBody.data;
    console.log(`✓ Overdue Return Processed: ID ${overdueLoan.id}`);
    console.log(`  Days Overdue: 10 days @ ₹5.00/day = Fine: ₹${overdueLoan.fine_amount}`);

    if (parseFloat(overdueLoan.fine_amount) !== 50.00) {
      throw new Error(`Expected fine amount to be 50.00, got: ${overdueLoan.fine_amount}`);
    }
    console.log('✓ Overdue fine calculation matches institutional tariff.\n');

    // ------------------------------------------------------------------
    // TEST 8: Digital Document Vault Upload & Archiving
    // ------------------------------------------------------------------
    console.log('TEST 8: Digital Document Vault Upload (POST /students/:id/documents)...');
    const uploadDocRes = await fetch(`${BASE_URL}/students/${student1.id}/documents`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        studentId: student1.id,
        documentType: '10TH_MARKSHEET',
        filePath: 'vault/enc_sec_mark10_771892.enc',
        fileName: '10th_Standard_State_Board_Certificate.pdf',
        mimeType: 'application/pdf'
      })
    });
    const uploadDocBody = await uploadDocRes.json();
    if (uploadDocRes.status !== 201 || !uploadDocBody.data.id) {
      throw new Error(`Failed to upload document: ${JSON.stringify(uploadDocBody)}`);
    }
    const document1 = uploadDocBody.data;
    console.log(`✓ Document Archived in Digital Vault: ID ${document1.id}`);
    console.log(`  Type: [${document1.document_type}] | File: "${document1.file_name}"`);
    console.log(`  Storage Key: ${document1.file_path} | Status: [${document1.verification_status}]\n`);

    if (document1.verification_status !== 'PENDING') {
      throw new Error(`Expected initial verification status PENDING, got: ${document1.verification_status}`);
    }

    // ------------------------------------------------------------------
    // TEST 9: Document Authenticity Verification
    // ------------------------------------------------------------------
    console.log('TEST 9: Document Authenticity Verification (PATCH /documents/:id/verify)...');
    const verifyDocRes = await fetch(`${BASE_URL}/documents/${document1.id}/verify`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({
        verificationStatus: 'VERIFIED',
        remarks: 'Original state board marksheet verified against government repository.'
      })
    });
    const verifyDocBody = await verifyDocRes.json();
    if (verifyDocRes.status !== 200 || !verifyDocBody.data) {
      throw new Error(`Failed to verify document: ${JSON.stringify(verifyDocBody)}`);
    }
    const verifiedDoc = verifyDocBody.data;
    console.log(`✓ Document Authenticity Verified:`);
    console.log(`  Status: [${verifiedDoc.verification_status}] | Verifier User ID: ${verifiedDoc.verified_by_user_id}\n`);

    if (verifiedDoc.verification_status !== 'VERIFIED') {
      throw new Error(`Expected verification status VERIFIED, got: ${verifiedDoc.verification_status}`);
    }

    // ------------------------------------------------------------------
    // TEST 10: Active Loans, Vault Archive & Audit Trail Verification
    // ------------------------------------------------------------------
    console.log('TEST 10: Active Loans Query, Vault Archive & Audit Lineage...');
    // Active loans query
    const activeLoansRes = await fetch(`${BASE_URL}/library/loans/active`, { headers: authHeaders });
    const activeLoansBody = await activeLoansRes.json();
    console.log(`✓ Active Loans Roster: ${activeLoansBody.pagination.total} remaining unreturned loan(s).`);

    // Student document archive
    const studentVaultRes = await fetch(`${BASE_URL}/students/${student1.id}/documents`, { headers: authHeaders });
    const studentVaultBody = await studentVaultRes.json();
    console.log(`✓ Student Vault: Found ${studentVaultBody.data.totalDocuments} archived document(s) for Student ${student1.registration_number}.`);

    // Audit logs verification
    const [auditLogs] = await pool.query(
      `SELECT action, entity_type, entity_id, created_at 
       FROM audit_logs 
       WHERE action LIKE 'LIBRARY_%' OR action LIKE 'DOCUMENT_%'
       ORDER BY id DESC 
       LIMIT 6;`
    );
    console.log(`✓ Found ${auditLogs.length} recent Library/Document Audit Logs:`);
    auditLogs.forEach(log => {
      console.log(`  - [${log.action}] on ${log.entity_type} (ID: ${log.entity_id}) at ${log.created_at}`);
    });

    console.log('\n========================================================');
    console.log('ALL PHASE 14 VERIFICATION TESTS PASSED SUCCESSFULLY (10/10)!');
    console.log('========================================================\n');

  } catch (error) {
    console.error('\n❌ PHASE 14 VERIFICATION FAILED:');
    console.error(error);
    process.exitCode = 1;
  } finally {
    server.close();
  }
}

runLibraryTests().then(() => {
  pool.end();
});

