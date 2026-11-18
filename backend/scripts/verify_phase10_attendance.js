/**
 * Phase 10 Verification Test Suite: Attendance Recording & Concurrency Control Subsystem
 */

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const { pool } = require('../src/config/database');
const app = require('../src/app');

const TEST_PORT = 5998;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}/api/v1`;

async function runAttendanceTests() {
  console.log('========================================================');
  console.log('PHASE 10: ATTENDANCE RECORDING & CONCURRENCY VERIFICATION');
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
    console.log('1. Loading Subsystem Prerequisites (AY, Sem, Section, Subject, Faculty, Students)...');

    // Academic Year
    const aysRes = await fetch(`${BASE_URL}/academic-years`, { headers: authHeaders });
    const academicYear = (await aysRes.json()).data[0];

    // Semester
    const semsRes = await fetch(`${BASE_URL}/semesters`, { headers: authHeaders });
    const semester = (await semsRes.json()).data[0];

    // Section
    const secsRes = await fetch(`${BASE_URL}/sections`, { headers: authHeaders });
    const section = (await secsRes.json()).data[0];

    // Subject
    const subsRes = await fetch(`${BASE_URL}/subjects`, { headers: authHeaders });
    const subject = (await subsRes.json()).data[0];

    // Faculty
    const facRes = await fetch(`${BASE_URL}/faculty`, { headers: authHeaders });
    let faculty = (await facRes.json()).data.find(f => f.status === 'ACTIVE');
    if (!faculty) {
      const facList = (await facRes.json()).data;
      await fetch(`${BASE_URL}/faculty/${facList[0].id}/status`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({ status: 'ACTIVE' })
      });
      faculty = (await (await fetch(`${BASE_URL}/faculty/${facList[0].id}`, { headers: authHeaders })).json()).data;
    }

    // Load enrolled students in section
    let [enrolledStudents] = await pool.query(
      `SELECT s.id, s.registration_number, u.first_name, u.last_name
       FROM students s
       JOIN users u ON u.id = s.user_id
       JOIN student_semester_enrollments sse ON sse.student_id = s.id
       WHERE sse.section_id = ? AND sse.is_current = TRUE
       ORDER BY s.id ASC;`,
      [section.id]
    );

    if (enrolledStudents.length < 2) {
      // Need at least 2 enrolled students for robust roll-call testing
      const coursesRes = await fetch(`${BASE_URL}/courses`, { headers: authHeaders });
      const course = (await coursesRes.json()).data[0];
      const deptsRes = await fetch(`${BASE_URL}/departments`, { headers: authHeaders });
      const dept = (await deptsRes.json()).data.find(d => d.id === course.department_id);
      const batchesRes = await fetch(`${BASE_URL}/batches`, { headers: authHeaders });
      const batch = (await batchesRes.json()).data[0];

      const countToAdmit = 2 - enrolledStudents.length;
      for (let i = 1; i <= countToAdmit; i++) {
        const suf = `${Date.now().toString().slice(-4)}${i}`;
        const newStuRes = await fetch(`${BASE_URL}/students`, {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({
            departmentId: dept.id,
            courseId: course.id,
            batchId: batch.id,
            registrationNumber: `REG${suf}`,
            firstName: `Student${i}`,
            lastName: 'Demo',
            email: `stu.${suf}@institution.edu`,
            personalEmail: `stu.${suf}@gmail.com`,
            admissionDate: '2026-06-01',
            dateOfBirth: '2005-05-15',
            gender: 'MALE',
            primaryContactPhone: '9876543210',
            currentAddress: 'Hostel Block A, PSG Tech',
            permanentAddress: 'Coimbatore, Tamil Nadu',
            initialEnrollment: {
              academicYearId: academicYear.id,
              semesterId: semester.id,
              sectionId: section.id,
              rollNumber: `R${suf}`
            }
          })
        });
        const created = (await newStuRes.json()).data;
        if (created) enrolledStudents.push(created);
      }
    }

    const student1 = enrolledStudents[0];
    const student2 = enrolledStudents[1] || enrolledStudents[0];

    console.log(`✓ Prerequisites Loaded:`);
    console.log(`  - Academic Year: [${academicYear.code}] (ID: ${academicYear.id})`);
    console.log(`  - Semester:      Sem ${semester.semester_number} (${semester.type}) (ID: ${semester.id})`);
    console.log(`  - Section:       [${section.name}] (ID: ${section.id})`);
    console.log(`  - Subject:       [${subject.code}] "${subject.name}" (ID: ${subject.id})`);
    console.log(`  - Faculty:       [${faculty.employee_id}] ${faculty.first_name} ${faculty.last_name} (ID: ${faculty.id})`);
    console.log(`  - Student 1:     [${student1.registration_number}] (ID: ${student1.id})`);
    console.log(`  - Student 2:     [${student2.registration_number}] (ID: ${student2.id})\n`);

    // ------------------------------------------------------------------
    // TEST 1: Submit Whole-Section Attendance Session
    // ------------------------------------------------------------------
    console.log('TEST 1: Submit Whole-Section Attendance Session (POST /attendance/sessions)...');
    const sessionDate = '2026-08-10';
    const slotNumber = 1;

    const sessionPayload = {
      sectionId: section.id,
      semesterId: semester.id,
      academicYearId: academicYear.id,
      sessionDate,
      slotNumber,
      sessionType: 'SUBJECT_PERIOD',
      reservationScope: 'WHOLE_SECTION',
      subGroup: 'ALL',
      subjectId: subject.id,
      facultyId: faculty.id,
      topicCovered: 'Introduction to Distributed File Systems & GFS Architecture',
      records: [
        { studentId: student1.id, status: 'PRESENT', remarks: 'On time' },
        { studentId: student2.id, status: 'ABSENT', remarks: 'Unexcused absence' }
      ]
    };

    const submitRes = await fetch(`${BASE_URL}/attendance/sessions`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(sessionPayload)
    });
    const submitBody = await submitRes.json();

    if (submitRes.status !== 201 || !submitBody.data.id) {
      throw new Error(`Failed to submit attendance session: ${JSON.stringify(submitBody)}`);
    }
    const session1 = submitBody.data;
    console.log(`✓ Attendance Session Recorded: ID ${session1.id}`);
    console.log(`  Date: ${session1.session_date} | Slot: ${session1.slot_number} (${session1.session_type})`);
    console.log(`  Topic: "${session1.topic_covered}"`);
    console.log(`  Summary: Total: ${session1.total_enrolled}, Present: ${session1.present_count}, Absent: ${session1.absent_count}, Rate: ${session1.attendance_percentage}%\n`);

    // ------------------------------------------------------------------
    // TEST 2: Concurrency & Duplicate Slot Reservation Shield
    // ------------------------------------------------------------------
    console.log('TEST 2: Slot Concurrency & Duplicate Reservation Shield...');
    // Attempting to submit another session for the exact same slot and section
    const dupRes = await fetch(`${BASE_URL}/attendance/sessions`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(sessionPayload)
    });
    const dupBody = await dupRes.json();

    if (dupRes.status === 409) {
      console.log(`✓ Duplicate slot reservation blocked (HTTP 409): ${dupBody.error?.message || dupBody.message}\n`);
    } else {
      throw new Error(`Expected HTTP 409 Conflict for duplicate slot, received HTTP ${dupRes.status}: ${JSON.stringify(dupBody)}`);
    }

    // ------------------------------------------------------------------
    // TEST 3: Reservation Scope Invariant Guard
    // ------------------------------------------------------------------
    console.log('TEST 3: Scope Invariant Guard (WHOLE_SECTION vs SUBGROUP_PARTITIONED)...');
    // Try to pass subgroup 'LAB_A' with WHOLE_SECTION scope -> Expect 400
    const invScopeRes = await fetch(`${BASE_URL}/attendance/sessions`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        ...sessionPayload,
        sessionDate: '2026-08-11',
        slotNumber: 2,
        reservationScope: 'WHOLE_SECTION',
        subGroup: 'LAB_A'
      })
    });
    const invScopeBody = await invScopeRes.json();

    if (invScopeRes.status === 400) {
      console.log(`✓ Scope mismatch correctly rejected (HTTP 400): ${invScopeBody.error?.message || invScopeBody.message}\n`);
    } else {
      throw new Error(`Expected HTTP 400 for scope mismatch, received HTTP ${invScopeRes.status}`);
    }

    // ------------------------------------------------------------------
    // TEST 4: Subgroup Partitioned Attendance Sessions
    // ------------------------------------------------------------------
    console.log('TEST 4: Subgroup Partitioned Attendance Sessions...');
    // Slot 2 on 2026-08-10: Subgroup BATCH_1
    const subGroupA_Res = await fetch(`${BASE_URL}/attendance/sessions`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        ...sessionPayload,
        sessionDate: '2026-08-10',
        slotNumber: 2,
        reservationScope: 'SUBGROUP_PARTITIONED',
        subGroup: 'BATCH_1',
        topicCovered: 'Lab Practical: Distributed MapReduce Execution',
        records: [{ studentId: student1.id, status: 'PRESENT' }]
      })
    });
    const subGroupA_Body = await subGroupA_Res.json();
    if (subGroupA_Res.status !== 201) {
      throw new Error(`Failed to create BATCH_1 subgroup session: ${JSON.stringify(subGroupA_Body)}`);
    }
    console.log(`✓ Subgroup BATCH_1 session created in Slot 2.`);

    // Slot 2 on 2026-08-10: Subgroup BATCH_2 (Co-exists concurrently in the same slot!)
    const subGroupB_Res = await fetch(`${BASE_URL}/attendance/sessions`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        ...sessionPayload,
        sessionDate: '2026-08-10',
        slotNumber: 2,
        reservationScope: 'SUBGROUP_PARTITIONED',
        subGroup: 'BATCH_2',
        topicCovered: 'Lab Practical: Distributed MapReduce Execution',
        records: [{ studentId: student2.id, status: 'PRESENT' }]
      })
    });
    const subGroupB_Body = await subGroupB_Res.json();
    if (subGroupB_Res.status !== 201) {
      throw new Error(`Failed to create BATCH_2 subgroup session: ${JSON.stringify(subGroupB_Body)}`);
    }
    console.log(`✓ Subgroup BATCH_2 session created concurrently in Slot 2.`);

    // Attempting duplicate session for BATCH_1 in Slot 2 must be blocked
    const dupBatchARes = await fetch(`${BASE_URL}/attendance/sessions`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        ...sessionPayload,
        sessionDate: '2026-08-10',
        slotNumber: 2,
        reservationScope: 'SUBGROUP_PARTITIONED',
        subGroup: 'BATCH_1',
        records: [{ studentId: student1.id, status: 'PRESENT' }]
      })
    });
    const dupBatchABody = await dupBatchARes.json();
    if (dupBatchARes.status === 409) {
      console.log(`✓ Duplicate subgroup session blocked (HTTP 409): ${dupBatchABody.error?.message || dupBatchABody.message}\n`);
    } else {
      throw new Error(`Expected HTTP 409 for duplicate subgroup session, received HTTP ${dupBatchARes.status}`);
    }

    // ------------------------------------------------------------------
    // TEST 5: Retrieve Session with Complete Student Roster
    // ------------------------------------------------------------------
    console.log('TEST 5: Retrieve Session with Complete Student Roster (GET /attendance/sessions/:id)...');
    const getSessionRes = await fetch(`${BASE_URL}/attendance/sessions/${session1.id}`, { headers: authHeaders });
    const getSessionBody = await getSessionRes.json();

    if (getSessionRes.status !== 200 || !Array.isArray(getSessionBody.data.records)) {
      throw new Error(`Failed to get session details: ${JSON.stringify(getSessionBody)}`);
    }
    const sessionDetails = getSessionBody.data;
    console.log(`✓ Session details loaded:`);
    console.log(`  - Session ID: ${sessionDetails.id} (${sessionDetails.section_name})`);
    console.log(`  - Students in Roll-Call: ${sessionDetails.records.length}`);
    sessionDetails.records.forEach(r => {
      console.log(`    * [${r.registration_number}] ${r.first_name} ${r.last_name}: ${r.status} (${r.remarks || 'No remarks'})`);
    });
    console.log('');

    // ------------------------------------------------------------------
    // TEST 6: Rectification Window (Update Attendance Record)
    // ------------------------------------------------------------------
    console.log('TEST 6: Update Attendance Record (PATCH /attendance/records/:id)...');
    const absentRecord = sessionDetails.records.find(r => r.status === 'ABSENT');
    if (!absentRecord) throw new Error('Expected at least one ABSENT record');

    const updateRecRes = await fetch(`${BASE_URL}/attendance/records/${absentRecord.id}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({
        status: 'EXCUSED',
        remarks: 'Approved medical certificate verified by HOD'
      })
    });
    const updateRecBody = await updateRecRes.json();

    if (updateRecRes.status !== 200 || updateRecBody.data.status !== 'EXCUSED') {
      throw new Error(`Failed to update attendance record: ${JSON.stringify(updateRecBody)}`);
    }
    console.log(`✓ Record ${absentRecord.id} updated: Status changed to [${updateRecBody.data.status}] with remarks "${updateRecBody.data.remarks}"\n`);

    // ------------------------------------------------------------------
    // TEST 7: Cumulative & Subject-wise Student Attendance Report
    // ------------------------------------------------------------------
    console.log('TEST 7: Cumulative & Subject-wise Student Attendance Report (GET /attendance/student/:id)...');
    const stuReportRes = await fetch(`${BASE_URL}/attendance/student/${student1.id}?semesterId=${semester.id}`, {
      headers: authHeaders
    });
    const stuReportBody = await stuReportRes.json();

    if (stuReportRes.status !== 200 || !stuReportBody.data.overall) {
      throw new Error(`Failed to get student attendance report: ${JSON.stringify(stuReportBody)}`);
    }
    const rep = stuReportBody.data;
    console.log(`✓ Student Report for [${rep.student.registrationNumber}] ${rep.student.fullName}:`);
    console.log(`  - Cumulative: ${rep.overall.attendedClasses}/${rep.overall.totalClasses} classes (${rep.overall.cumulativePercentage}%)`);
    console.log(`  - Shortage Alert: ${rep.overall.isShortage ? 'YES (Below 75%)' : 'NO (Eligible)'}`);
    console.log(`  - Subject Breakdown: ${rep.subjectBreakdown.length} subject(s) tracked.\n`);

    // ------------------------------------------------------------------
    // TEST 8: Section Attendance Ledger
    // ------------------------------------------------------------------
    console.log('TEST 8: Section Attendance Ledger (GET /attendance/section/:id)...');
    const secLedgerRes = await fetch(`${BASE_URL}/attendance/section/${section.id}?semesterId=${semester.id}`, {
      headers: authHeaders
    });
    const secLedgerBody = await secLedgerRes.json();

    if (secLedgerRes.status !== 200 || !Array.isArray(secLedgerBody.data.roster)) {
      throw new Error(`Failed to get section attendance ledger: ${JSON.stringify(secLedgerBody)}`);
    }
    console.log(`✓ Section [${secLedgerBody.data.section.name}] Ledger: ${secLedgerBody.data.roster.length} student(s) aggregated.\n`);

    // ------------------------------------------------------------------
    // TEST 9: Attendance Shortage Audit (75% Minimum Threshold)
    // ------------------------------------------------------------------
    console.log('TEST 9: Attendance Shortage Audit (< 75% Threshold)...');
    // Add an absent session for student 2 to trigger a shortage
    const shortageSessionRes = await fetch(`${BASE_URL}/attendance/sessions`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        ...sessionPayload,
        sessionDate: '2026-08-12',
        slotNumber: 3,
        records: [
          { studentId: student1.id, status: 'PRESENT' },
          { studentId: student2.id, status: 'ABSENT' }
        ]
      })
    });
    if (shortageSessionRes.status !== 201) {
      throw new Error(`Failed to create session for shortage test: ${await shortageSessionRes.text()}`);
    }

    const auditRes = await fetch(
      `${BASE_URL}/attendance/audit/shortage?sectionId=${section.id}&semesterId=${semester.id}&threshold=75`,
      { headers: authHeaders }
    );
    const auditBody = await auditRes.json();

    if (auditRes.status !== 200 || !Array.isArray(auditBody.data.shortages)) {
      throw new Error(`Failed to get shortage audit: ${JSON.stringify(auditBody)}`);
    }
    console.log(`✓ Shortage Audit Completed (Threshold: ${auditBody.data.thresholdPercentage}%):`);
    console.log(`  - Students Below 75%: ${auditBody.data.shortageCount}`);
    auditBody.data.shortages.forEach(s => {
      console.log(`    * [${s.registrationNumber}] ${s.studentName}: ${s.attendancePercentage}% (${s.attendedClasses}/${s.totalClasses} classes)`);
    });
    console.log('');

    // ------------------------------------------------------------------
    // TEST 10: Unauthenticated Guard & Audit Trail Verification
    // ------------------------------------------------------------------
    console.log('TEST 10: Unauthenticated Access Guard & Audit Trail Verification...');
    const unauthRes = await fetch(`${BASE_URL}/attendance/sessions`);
    if (unauthRes.status === 401) {
      console.log('✓ Unauthenticated request rejected with HTTP 401 Unauthorized.');
    } else {
      throw new Error(`Expected HTTP 401, received HTTP ${unauthRes.status}`);
    }

    const [auditRows] = await pool.query(
      `SELECT action, entity_type, entity_id, created_at 
       FROM audit_logs 
       WHERE entity_type IN ('ATTENDANCE_SESSION', 'ATTENDANCE_RECORD')
       ORDER BY id DESC 
       LIMIT 5;`
    );
    console.log(`✓ Found ${auditRows.length} recent attendance audit logs:`);
    auditRows.forEach(log => {
      console.log(`  - [${log.action}] on ${log.entity_type} (ID: ${log.entity_id}) at ${log.created_at}`);
    });

    console.log('\n========================================================');
    console.log('ALL PHASE 10 VERIFICATION TESTS PASSED SUCCESSFULLY (10/10)!');
    console.log('========================================================\n');

  } catch (error) {
    console.error('\n❌ PHASE 10 VERIFICATION FAILED:');
    console.error(error);
    process.exitCode = 1;
  } finally {
    server.close();
    await pool.end();
  }
}

runAttendanceTests();
