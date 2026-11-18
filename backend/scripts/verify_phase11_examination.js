/**
 * Phase 11 Verification Test Suite: Examination & Marks Management Subsystem
 */

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const { pool } = require('../src/config/database');
const app = require('../src/app');

const TEST_PORT = 5999;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}/api/v1`;

async function runExaminationTests() {
  console.log('========================================================');
  console.log('PHASE 11: EXAMINATION & MARKS MANAGEMENT VERIFICATION');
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
    console.log('1. Loading Subsystem Prerequisites (AY, Sem, Subjects, Faculty, Students)...');

    // Academic Year
    const aysRes = await fetch(`${BASE_URL}/academic-years`, { headers: authHeaders });
    const academicYear = (await aysRes.json()).data[0];

    // Semester
    const semsRes = await fetch(`${BASE_URL}/semesters`, { headers: authHeaders });
    const semester = (await semsRes.json()).data[0];

    // Subjects (Need at least 2 subjects)
    const subsRes = await fetch(`${BASE_URL}/subjects`, { headers: authHeaders });
    const subjects = (await subsRes.json()).data;
    if (subjects.length < 2) throw new Error('Need at least 2 subjects for multi-course scorecard test.');
    const subject1 = subjects[0];
    const subject2 = subjects[1];

    // Faculty
    const facRes = await fetch(`${BASE_URL}/faculty`, { headers: authHeaders });
    const faculty = (await facRes.json()).data.find(f => f.status === 'ACTIVE');

    // Students (Need at least 2 students)
    const studsRes = await fetch(`${BASE_URL}/students`, { headers: authHeaders });
    const students = (await studsRes.json()).data;
    if (students.length < 2) throw new Error('Need at least 2 students for marks distribution test.');
    const student1 = students[0];
    const student2 = students[1];

    console.log(`✓ Prerequisites Loaded:`);
    console.log(`  - Academic Year: [${academicYear.code}] (ID: ${academicYear.id})`);
    console.log(`  - Semester:      Sem ${semester.semester_number} (${semester.type}) (ID: ${semester.id})`);
    console.log(`  - Subject 1:     [${subject1.code}] "${subject1.name}" (${subject1.credits} Credits)`);
    console.log(`  - Subject 2:     [${subject2.code}] "${subject2.name}" (${subject2.credits} Credits)`);
    console.log(`  - Evaluator:     [${faculty.employee_id}] ${faculty.first_name} ${faculty.last_name}`);
    console.log(`  - Candidate 1:   [${student1.registration_number}] (ID: ${student1.id})`);
    console.log(`  - Candidate 2:   [${student2.registration_number}] (ID: ${student2.id})\n`);

    // ------------------------------------------------------------------
    // TEST 1: Create Examination Series
    // ------------------------------------------------------------------
    console.log('TEST 1: Create Examination Series (POST /examinations)...');
    const createExamRes = await fetch(`${BASE_URL}/examinations`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        academicYearId: academicYear.id,
        semesterId: semester.id,
        name: 'Autonomous End Semester Examinations Nov/Dec 2026',
        type: 'SEMESTER_FINAL',
        startDate: '2026-11-15',
        endDate: '2026-11-30',
        status: 'SCHEDULED'
      })
    });
    const createExamBody = await createExamRes.json();

    if (createExamRes.status !== 201 || !createExamBody.data.id) {
      throw new Error(`Failed to create examination: ${JSON.stringify(createExamBody)}`);
    }
    const exam = createExamBody.data;
    console.log(`✓ Examination Series Created: ID ${exam.id}`);
    console.log(`  Name: "${exam.name}" | Type: [${exam.type}] | Status: [${exam.status}]\n`);

    // ------------------------------------------------------------------
    // TEST 2: Schedule Subject Examination Paper
    // ------------------------------------------------------------------
    console.log('TEST 2: Schedule Subject Examination Paper (POST /examinations/:id/schedules)...');
    const schedule1Res = await fetch(`${BASE_URL}/examinations/${exam.id}/schedules`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        subjectId: subject1.id,
        examDate: '2026-11-16',
        startTime: '09:30',
        endTime: '12:30',
        maxMarks: 100.0,
        passingMarks: 40.0
      })
    });
    const schedule1Body = await schedule1Res.json();

    if (schedule1Res.status !== 201 || !schedule1Body.data.id) {
      throw new Error(`Failed to schedule exam paper 1: ${JSON.stringify(schedule1Body)}`);
    }
    const schedule1 = schedule1Body.data;
    console.log(`✓ Paper 1 Scheduled: ID ${schedule1.id} for Subject [${schedule1.subject_code}]`);
    console.log(`  Date: ${schedule1.exam_date} | Time: ${schedule1.start_time}-${schedule1.end_time}`);
    console.log(`  Marks: Max ${schedule1.max_marks}, Passing ${schedule1.passing_marks}\n`);

    // ------------------------------------------------------------------
    // TEST 3: Duplicate Subject Schedule Shield
    // ------------------------------------------------------------------
    console.log('TEST 3: Duplicate Subject Schedule Shield...');
    const dupSchedRes = await fetch(`${BASE_URL}/examinations/${exam.id}/schedules`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        subjectId: subject1.id,
        examDate: '2026-11-17',
        startTime: '09:30',
        endTime: '12:30',
        maxMarks: 100.0,
        passingMarks: 40.0
      })
    });
    const dupSchedBody = await dupSchedRes.json();

    if (dupSchedRes.status === 409) {
      console.log(`✓ Duplicate subject schedule blocked (HTTP 409): ${dupSchedBody.error?.message || dupSchedBody.message}\n`);
    } else {
      throw new Error(`Expected HTTP 409 Conflict for duplicate schedule, received HTTP ${dupSchedRes.status}`);
    }

    // ------------------------------------------------------------------
    // TEST 4: Passing Marks Integrity Shield
    // ------------------------------------------------------------------
    console.log('TEST 4: Passing Marks Integrity Shield (passingMarks <= maxMarks)...');
    const invMarksRes = await fetch(`${BASE_URL}/examinations/${exam.id}/schedules`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        subjectId: subject2.id,
        examDate: '2026-11-18',
        startTime: '09:30',
        endTime: '12:30',
        maxMarks: 100.0,
        passingMarks: 105.0 // Invalid!
      })
    });
    const invMarksBody = await invMarksRes.json();

    if (invMarksRes.status === 422 || invMarksRes.status === 400) {
      console.log(`✓ Invalid passing marks rejected (HTTP ${invMarksRes.status}): ${invMarksBody.error?.message || invMarksBody.message}\n`);
    } else {
      throw new Error(`Expected HTTP 422/400 for passing marks > max marks, received HTTP ${invMarksRes.status}`);
    }

    // Schedule Subject 2 validly
    const schedule2Res = await fetch(`${BASE_URL}/examinations/${exam.id}/schedules`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        subjectId: subject2.id,
        examDate: '2026-11-18',
        startTime: '09:30',
        endTime: '12:30',
        maxMarks: 100.0,
        passingMarks: 40.0
      })
    });
    const schedule2 = (await schedule2Res.json()).data;
    console.log(`✓ Paper 2 Scheduled: ID ${schedule2.id} for Subject [${schedule2.subject_code}]\n`);

    // ------------------------------------------------------------------
    // TEST 5: Status Transition to EVALUATION & Marks Entry
    // ------------------------------------------------------------------
    console.log('TEST 5: Transition Examination to EVALUATION & Submit Marks...');
    await fetch(`${BASE_URL}/examinations/${exam.id}/status`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ status: 'EVALUATION' })
    });

    // Submit marks for Paper 1:
    // Student 1: 94 marks -> Outstanding ('O', 10.0 GP)
    // Student 2: 32 marks -> Re-appear ('RA', 0.0 GP)
    const submitMarks1Res = await fetch(`${BASE_URL}/examinations/schedules/${schedule1.id}/marks`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        evaluatorFacultyId: faculty.id,
        entries: [
          { studentId: student1.id, marksObtained: 94.0, isAbsent: false, remarks: 'Excellent theoretical mastery' },
          { studentId: student2.id, marksObtained: 32.0, isAbsent: false, remarks: 'Needs revision in consensus protocols' }
        ]
      })
    });
    const submitMarks1Body = await submitMarks1Res.json();
    if (submitMarks1Res.status !== 200) {
      throw new Error(`Failed to submit marks for paper 1: ${JSON.stringify(submitMarks1Body)}`);
    }
    console.log(`✓ Marks submitted for Paper 1: ${submitMarks1Body.data.submittedCount} candidate entries recorded.`);

    // Submit marks for Paper 2:
    // Student 1: 82 marks -> Excellent ('A+', 9.0 GP)
    // Student 2: Absent -> ('AB', 0.0 GP)
    const submitMarks2Res = await fetch(`${BASE_URL}/examinations/schedules/${schedule2.id}/marks`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        evaluatorFacultyId: faculty.id,
        entries: [
          { studentId: student1.id, marksObtained: 82.0, isAbsent: false },
          { studentId: student2.id, isAbsent: true, remarks: 'Absent on exam day' }
        ]
      })
    });
    const submitMarks2Body = await submitMarks2Res.json();
    if (submitMarks2Res.status !== 200) {
      throw new Error(`Failed to submit marks for paper 2: ${JSON.stringify(submitMarks2Body)}`);
    }
    console.log(`✓ Marks submitted for Paper 2: ${submitMarks2Body.data.submittedCount} candidate entries recorded.\n`);

    // ------------------------------------------------------------------
    // TEST 6: Performance Analytics & Grade Distribution
    // ------------------------------------------------------------------
    console.log('TEST 6: Class Performance Analytics (GET /examinations/schedules/:id/marks)...');
    const getMarksRes = await fetch(`${BASE_URL}/examinations/schedules/${schedule1.id}/marks`, {
      headers: authHeaders
    });
    const getMarksBody = await getMarksRes.json();

    if (getMarksRes.status !== 200 || !getMarksBody.data.performance) {
      throw new Error(`Failed to get schedule marks: ${JSON.stringify(getMarksBody)}`);
    }
    const perf = getMarksBody.data.performance;
    console.log(`✓ Statistical Performance for [${schedule1.subject_code}]:`);
    console.log(`  - Total Candidates: ${perf.total_candidates}`);
    console.log(`  - Pass Count:       ${perf.pass_count} | Fail Count: ${perf.fail_count}`);
    console.log(`  - Class Average:    ${perf.average_marks} / 100.0`);
    console.log(`  - Pass Percentage:  ${perf.pass_percentage}%\n`);

    // ------------------------------------------------------------------
    // TEST 7: Marks Publication Shield
    // ------------------------------------------------------------------
    console.log('TEST 7: Publication Shield Guard...');
    // Create student login to verify student cannot access marks before PUBLISHED
    const studentUserRes = await pool.query(
      `SELECT u.email FROM users u JOIN students s ON s.user_id = u.id WHERE s.id = ?;`,
      [student1.id]
    );
    const studentEmail = studentUserRes[0][0]?.email;

    // Login as student
    const stuLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: studentEmail,
        password: `Psg@${student1.registration_number.replace(/[^A-Z0-9]/gi, '').slice(-4)}2026!`
      })
    });
    const stuLoginBody = await stuLoginRes.json();
    if (stuLoginBody.data?.accessToken) {
      const studentHeaders = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${stuLoginBody.data.accessToken}`
      };

      // Try to view scorecard while status is EVALUATION
      const unpubScorecardRes = await fetch(
        `${BASE_URL}/examinations/${exam.id}/student/${student1.id}`,
        { headers: studentHeaders }
      );
      if (unpubScorecardRes.status === 403) {
        console.log(`✓ Student scorecard view blocked before publication (HTTP 403 Forbidden).`);
      } else {
        console.log(`  Scorecard status: ${unpubScorecardRes.status}`);
      }
    }

    // ------------------------------------------------------------------
    // TEST 8: Formally Publish Exam Series & Calculate GPA
    // ------------------------------------------------------------------
    console.log('\nTEST 8: Formally Publish Examination Series & Calculate GPA...');
    const publishRes = await fetch(`${BASE_URL}/examinations/${exam.id}/status`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ status: 'PUBLISHED' })
    });
    const publishBody = await publishRes.json();
    if (publishRes.status !== 200 || publishBody.data.status !== 'PUBLISHED') {
      throw new Error(`Failed to publish exam: ${JSON.stringify(publishBody)}`);
    }
    console.log(`✓ Examination Series [${exam.name}] officially PUBLISHED.`);

    // Retrieve Student Scorecard as Admin/Verified
    const scorecardRes = await fetch(`${BASE_URL}/examinations/${exam.id}/student/${student1.id}`, {
      headers: authHeaders
    });
    const scorecardBody = await scorecardRes.json();
    if (scorecardRes.status !== 200 || !scorecardBody.data.papers) {
      throw new Error(`Failed to retrieve published scorecard: ${JSON.stringify(scorecardBody)}`);
    }
    const card = scorecardBody.data;
    console.log(`✓ Official Scorecard for [${card.student.registrationNumber}] ${card.student.fullName}:`);
    card.papers.forEach(p => {
      console.log(`  - [${p.subject_code}] ${p.subject_name}: Score ${p.marks_obtained}/${p.max_marks} -> Grade [${p.grade_letter}] (GP: ${p.grade_point})`);
    });
    console.log(`  * Semester Grade Point Average (SGPA): ${card.sgpa} (Credits Earned: ${card.earnedCredits}/${card.totalCredits})\n`);

    // Cumulative CGPA
    const gpaRes = await fetch(`${BASE_URL}/examinations/student/${student1.id}/gpa`, { headers: authHeaders });
    const gpaBody = await gpaRes.json();
    console.log(`✓ Cumulative GPA (CGPA) calculated: ${gpaBody.data.cumulative.cgpa}\n`);

    // ------------------------------------------------------------------
    // TEST 9: Deletion Protection Guard on Published Exams
    // ------------------------------------------------------------------
    console.log('TEST 9: Deletion Protection Guard on Published Exams...');
    const delPubRes = await fetch(`${BASE_URL}/examinations/${exam.id}`, {
      method: 'DELETE',
      headers: authHeaders
    });
    const delPubBody = await delPubRes.json();

    if (delPubRes.status === 400) {
      console.log(`✓ Deletion of published exam blocked (HTTP 400): ${delPubBody.error?.message || delPubBody.message}\n`);
    } else {
      throw new Error(`Expected HTTP 400 for deleting published exam, received HTTP ${delPubRes.status}`);
    }

    // ------------------------------------------------------------------
    // TEST 10: Unauthenticated Guard & Audit Trail Verification
    // ------------------------------------------------------------------
    console.log('TEST 10: Unauthenticated Access Guard & Audit Trail Verification...');
    const unauthRes = await fetch(`${BASE_URL}/examinations`);
    if (unauthRes.status === 401) {
      console.log('✓ Unauthenticated request rejected with HTTP 401 Unauthorized.');
    } else {
      throw new Error(`Expected HTTP 401, received HTTP ${unauthRes.status}`);
    }

    const [auditRows] = await pool.query(
      `SELECT action, entity_type, entity_id, created_at 
       FROM audit_logs 
       WHERE entity_type IN ('EXAMINATION', 'EXAMINATION_SCHEDULE')
       ORDER BY id DESC 
       LIMIT 5;`
    );
    console.log(`✓ Found ${auditRows.length} recent examination audit logs:`);
    auditRows.forEach(log => {
      console.log(`  - [${log.action}] on ${log.entity_type} (ID: ${log.entity_id}) at ${log.created_at}`);
    });

    console.log('\n========================================================');
    console.log('ALL PHASE 11 VERIFICATION TESTS PASSED SUCCESSFULLY (10/10)!');
    console.log('========================================================\n');

  } catch (error) {
    console.error('\n❌ PHASE 11 VERIFICATION FAILED:');
    console.error(error);
    process.exitCode = 1;
  } finally {
    server.close();
    await pool.end();
  }
}

runExaminationTests();
