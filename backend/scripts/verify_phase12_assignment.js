/**
 * Phase 12 Verification Test Suite: Assignment & Coursework Management Subsystem
 */

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const { pool } = require('../src/config/database');
const app = require('../src/app');

const TEST_PORT = 6001;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}/api/v1`;

async function runAssignmentTests() {
  console.log('========================================================');
  console.log('PHASE 12: ASSIGNMENT & COURSEWORK MANAGEMENT VERIFICATION');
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
    console.log('1. Loading Subsystem Prerequisites (Section, Subject, Faculty, Students)...');

    // Section
    const secsRes = await fetch(`${BASE_URL}/sections`, { headers: authHeaders });
    const section = (await secsRes.json()).data[0];

    // Subject
    const subsRes = await fetch(`${BASE_URL}/subjects`, { headers: authHeaders });
    const subject = (await subsRes.json()).data[0];

    // Faculty
    const facRes = await fetch(`${BASE_URL}/faculty`, { headers: authHeaders });
    const faculty = (await facRes.json()).data.find(f => f.status === 'ACTIVE');

    // Students
    const studsRes = await fetch(`${BASE_URL}/students`, { headers: authHeaders });
    const students = (await studsRes.json()).data;
    const student1 = students[0];
    const student2 = students[1] || students[0];

    console.log(`✓ Prerequisites Loaded:`);
    console.log(`  - Section:   [${section.name}] (ID: ${section.id})`);
    console.log(`  - Subject:   [${subject.code}] "${subject.name}" (ID: ${subject.id})`);
    console.log(`  - Faculty:   [${faculty.employee_id}] ${faculty.first_name} ${faculty.last_name} (ID: ${faculty.id})`);
    console.log(`  - Student 1: [${student1.registration_number}] (ID: ${student1.id})`);
    console.log(`  - Student 2: [${student2.registration_number}] (ID: ${student2.id})\n`);

    // ------------------------------------------------------------------
    // TEST 1: Create Coursework Assignment
    // ------------------------------------------------------------------
    console.log('TEST 1: Create Coursework Assignment (POST /assignments)...');
    const createAssignRes = await fetch(`${BASE_URL}/assignments`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        subjectId: subject.id,
        facultyId: faculty.id,
        sectionId: section.id,
        title: 'Assignment 1: Distributed Raft Consensus Engine',
        description: 'Implement leader election, log replication, and heartbeat timers according to Ongaro & Ousterhout paper.',
        maxMarks: 25,
        dueDate: '2026-11-30 23:59:00',
        attachmentPath: '/materials/cs8002/raft_spec.pdf'
      })
    });
    const createAssignBody = await createAssignRes.json();

    if (createAssignRes.status !== 201 || !createAssignBody.data.id) {
      throw new Error(`Failed to create assignment: ${JSON.stringify(createAssignBody)}`);
    }
    const assignment1 = createAssignBody.data;
    console.log(`✓ Coursework Published: ID ${assignment1.id}`);
    console.log(`  Title: "${assignment1.title}"`);
    console.log(`  Max Marks: ${assignment1.max_marks} | Due: ${assignment1.due_date}\n`);

    // ------------------------------------------------------------------
    // TEST 2: Retrieve Assignment Details & Metadata
    // ------------------------------------------------------------------
    console.log('TEST 2: Retrieve Assignment Details & Metrics (GET /assignments/:id)...');
    const getAssignRes = await fetch(`${BASE_URL}/assignments/${assignment1.id}`, { headers: authHeaders });
    const getAssignBody = await getAssignRes.json();

    if (getAssignRes.status !== 200 || !getAssignBody.data.stats) {
      throw new Error(`Failed to get assignment: ${JSON.stringify(getAssignBody)}`);
    }
    console.log(`✓ Assignment metadata loaded for Section [${getAssignBody.data.section_name}]:`);
    console.log(`  - Total Submissions: ${getAssignBody.data.stats.totalSubmissions}`);
    console.log(`  - Evaluated Count:   ${getAssignBody.data.stats.evaluatedCount}\n`);

    // ------------------------------------------------------------------
    // TEST 3: Student Coursework Submission (On-Time)
    // ------------------------------------------------------------------
    console.log('TEST 3: Student On-Time Coursework Submission (POST /assignments/:id/submissions)...');
    const submit1Res = await fetch(`${BASE_URL}/assignments/${assignment1.id}/submissions`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        studentId: student1.id,
        filePath: '/uploads/assignments/sub_raft_student1.zip',
        fileName: 'raft_consensus_impl_v1.zip'
      })
    });
    const submit1Body = await submit1Res.json();

    if (submit1Res.status !== 201 || !submit1Body.data.id) {
      throw new Error(`Failed to submit coursework: ${JSON.stringify(submit1Body)}`);
    }
    const submission1 = submit1Body.data;
    console.log(`✓ Coursework Submitted by Student 1: ID ${submission1.id}`);
    console.log(`  File: "${submission1.file_name}" | Status: [${submission1.status}]`);
    if (submission1.status !== 'SUBMITTED') {
      throw new Error(`Expected status SUBMITTED for on-time submission, got: ${submission1.status}`);
    }
    console.log('');

    // ------------------------------------------------------------------
    // TEST 4: Late Submission Policy Enforcement
    // ------------------------------------------------------------------
    console.log('TEST 4: Late Submission Policy Enforcement...');
    // Create an overdue assignment with due date in the past
    const overdueAssignRes = await fetch(`${BASE_URL}/assignments`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        subjectId: subject.id,
        facultyId: faculty.id,
        sectionId: section.id,
        title: 'Assignment 0: Preliminary Linux Kernel Modules',
        description: 'Build a basic char driver.',
        maxMarks: 10,
        dueDate: '2026-01-01 12:00:00' // Past due!
      })
    });
    const overdueAssignment = (await overdueAssignRes.json()).data;

    // Student 2 submits to this past due assignment
    const submitLateRes = await fetch(`${BASE_URL}/assignments/${overdueAssignment.id}/submissions`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        studentId: student2.id,
        filePath: '/uploads/assignments/sub_kernel_student2.tar.gz',
        fileName: 'kernel_char_driver.tar.gz'
      })
    });
    const submitLateBody = await submitLateRes.json();

    if (submitLateRes.status !== 201 || submitLateBody.data.status !== 'LATE') {
      throw new Error(`Expected status LATE for past-due submission, got: ${submitLateBody.data?.status}`);
    }
    console.log(`✓ Overdue submission automatically detected and flagged: [${submitLateBody.data.status}]\n`);

    // ------------------------------------------------------------------
    // TEST 5: Resubmission / Update Workflow
    // ------------------------------------------------------------------
    console.log('TEST 5: Resubmission / Revision Workflow before Grading...');
    const resubmitRes = await fetch(`${BASE_URL}/assignments/${assignment1.id}/submissions`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        studentId: student1.id,
        filePath: '/uploads/assignments/sub_raft_student1_v2.zip',
        fileName: 'raft_consensus_impl_v2_fixed.zip'
      })
    });
    const resubmitBody = await resubmitRes.json();
    if (resubmitRes.status !== 201 || resubmitBody.data.file_name !== 'raft_consensus_impl_v2_fixed.zip') {
      throw new Error(`Failed to resubmit updated coursework: ${JSON.stringify(resubmitBody)}`);
    }
    console.log(`✓ Submission revised successfully: New file "${resubmitBody.data.file_name}"\n`);

    // ------------------------------------------------------------------
    // TEST 6: Grade Coursework & Feedback Evaluation
    // ------------------------------------------------------------------
    console.log('TEST 6: Grade Coursework & Feedback Evaluation (PATCH /assignments/submissions/:id/grade)...');
    const gradeRes = await fetch(`${BASE_URL}/assignments/submissions/${submission1.id}/grade`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({
        marksAwarded: 24.5,
        feedback: 'Outstanding implementation of election timers, term increments, and log compaction.'
      })
    });
    const gradeBody = await gradeRes.json();

    if (gradeRes.status !== 200 || parseFloat(gradeBody.data.marks_awarded) !== 24.5) {
      throw new Error(`Failed to grade submission: ${JSON.stringify(gradeBody)}`);
    }
    console.log(`✓ Submission Evaluated: Marks Awarded: ${gradeBody.data.marks_awarded}/${assignment1.max_marks}`);
    console.log(`  Status: [${gradeBody.data.status}] | Feedback: "${gradeBody.data.feedback}"\n`);

    // ------------------------------------------------------------------
    // TEST 7: Marks Upper Bound Guard (marksAwarded <= maxMarks)
    // ------------------------------------------------------------------
    console.log('TEST 7: Marks Upper Bound Guard...');
    const invGradeRes = await fetch(`${BASE_URL}/assignments/submissions/${submission1.id}/grade`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({
        marksAwarded: 28.0, // Exceeds maxMarks (25)
        feedback: 'Bonus marks test'
      })
    });
    const invGradeBody = await invGradeRes.json();

    if (invGradeRes.status === 400) {
      console.log(`✓ Marks exceeding maximum blocked (HTTP 400): ${invGradeBody.error?.message || invGradeBody.message}\n`);
    } else {
      throw new Error(`Expected HTTP 400 for marks > max_marks, received HTTP ${invGradeRes.status}`);
    }

    // ------------------------------------------------------------------
    // TEST 8: Section Coursework Analytics & Stats
    // ------------------------------------------------------------------
    console.log('TEST 8: Section Coursework Analytics & Submission Roster...');
    const rosterRes = await fetch(`${BASE_URL}/assignments/${assignment1.id}/submissions`, { headers: authHeaders });
    const rosterBody = await rosterRes.json();

    if (rosterRes.status !== 200 || !rosterBody.data.stats) {
      throw new Error(`Failed to get assignment submissions roster: ${JSON.stringify(rosterBody)}`);
    }
    const stats = rosterBody.data.stats;
    console.log(`✓ Coursework Analytics for Assignment [${assignment1.id}]:`);
    console.log(`  - Total Submissions: ${stats.totalSubmissions}`);
    console.log(`  - Evaluated Count:   ${stats.evaluatedCount}`);
    console.log(`  - Average Marks:     ${stats.averageMarks} / ${assignment1.max_marks}`);
    console.log(`  - Highest Marks:     ${stats.highestMarks}`);

    // Student's submissions
    const stuSubsRes = await fetch(`${BASE_URL}/assignments/student/${student1.id}`, { headers: authHeaders });
    const stuSubsBody = await stuSubsRes.json();
    if (stuSubsRes.status !== 200 || !stuSubsBody.data || stuSubsBody.data.totalSubmitted === 0) {
      throw new Error(`Failed to retrieve valid student submissions: ${JSON.stringify(stuSubsBody)}`);
    }
    console.log(`✓ Student Coursework History: Student 1 has ${stuSubsBody.data.totalSubmitted} total submission(s).\n`);

    // ------------------------------------------------------------------
    // TEST 9: Assignment Soft-Deletion
    // ------------------------------------------------------------------
    console.log('TEST 9: Assignment Soft-Deletion (DELETE /assignments/:id)...');
    const delAssignRes = await fetch(`${BASE_URL}/assignments/${overdueAssignment.id}`, {
      method: 'DELETE',
      headers: authHeaders
    });
    const delAssignBody = await delAssignRes.json();
    if (delAssignRes.status !== 200) {
      throw new Error(`Failed to delete assignment: ${JSON.stringify(delAssignBody)}`);
    }
    console.log(`✓ Assignment [${overdueAssignment.title}] successfully soft-deleted.\n`);

    // ------------------------------------------------------------------
    // TEST 10: Security Guard & Audit Trail Verification
    // ------------------------------------------------------------------
    console.log('TEST 10: Unauthenticated Access Guard & Audit Trail Verification...');
    const unauthRes = await fetch(`${BASE_URL}/assignments`);
    if (unauthRes.status === 401) {
      console.log('✓ Unauthenticated request rejected with HTTP 401 Unauthorized.');
    } else {
      throw new Error(`Expected HTTP 401, received HTTP ${unauthRes.status}`);
    }

    const [auditRows] = await pool.query(
      `SELECT action, entity_type, entity_id, created_at 
       FROM audit_logs 
       WHERE entity_type IN ('ASSIGNMENT', 'SUBMISSION')
       ORDER BY id DESC 
       LIMIT 5;`
    );
    console.log(`✓ Found ${auditRows.length} recent coursework audit logs:`);
    auditRows.forEach(log => {
      console.log(`  - [${log.action}] on ${log.entity_type} (ID: ${log.entity_id}) at ${log.created_at}`);
    });

    console.log('\n========================================================');
    console.log('ALL PHASE 12 VERIFICATION TESTS PASSED SUCCESSFULLY (10/10)!');
    console.log('========================================================\n');

  } catch (error) {
    console.error('\n❌ PHASE 12 VERIFICATION FAILED:');
    console.error(error);
    process.exitCode = 1;
  } finally {
    server.close();
    await pool.end();
  }
}

runAssignmentTests();
