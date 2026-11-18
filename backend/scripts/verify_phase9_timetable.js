/**
 * Phase 9 Verification Test Suite: Timetable & Room Scheduling Engine Subsystem
 */

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const { pool } = require('../src/config/database');
const app = require('../src/app');

const TEST_PORT = 5997;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}/api/v1`;

async function runTimetableTests() {
  console.log('========================================================');
  console.log('PHASE 9: TIMETABLE & ROOM SCHEDULING ENGINE VERIFICATION');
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
    console.log('1. Loading Subsystem Prerequisites (AY, Sem, Section, Subject, Faculty)...');

    // Academic Years
    const aysRes = await fetch(`${BASE_URL}/academic-years`, { headers: authHeaders });
    const ays = (await aysRes.json()).data;
    if (!ays || ays.length === 0) throw new Error('No academic years available');
    const academicYear = ays[0];

    // Semesters
    const semsRes = await fetch(`${BASE_URL}/semesters`, { headers: authHeaders });
    const semesters = (await semsRes.json()).data;
    if (!semesters || semesters.length === 0) throw new Error('No semesters available');
    const semester = semesters[0];

    // Sections (Need at least 2 sections for multi-section conflict tests)
    const secsRes = await fetch(`${BASE_URL}/sections`, { headers: authHeaders });
    let sections = (await secsRes.json()).data;
    if (!sections || sections.length === 0) throw new Error('No sections available');
    const sectionA = sections[0];

    let sectionB = sections[1];
    if (!sectionB) {
      // Create a second section B for the batch
      const newSecRes = await fetch(`${BASE_URL}/sections`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ batchId: sectionA.batch_id, name: 'B', capacity: 60 })
      });
      sectionB = (await newSecRes.json()).data;
    }

    // Subjects
    const subsRes = await fetch(`${BASE_URL}/subjects`, { headers: authHeaders });
    let subjects = (await subsRes.json()).data;
    if (!subjects || subjects.length === 0) {
      // Create a subject if empty
      const deptsRes = await fetch(`${BASE_URL}/departments`, { headers: authHeaders });
      const dept = (await deptsRes.json()).data[0];
      const coursesRes = await fetch(`${BASE_URL}/courses`, { headers: authHeaders });
      const course = (await coursesRes.json()).data[0];

      const newSubRes = await fetch(`${BASE_URL}/subjects`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          departmentId: dept.id,
          courseId: course.id,
          code: `CS${Date.now().toString().slice(-4)}`,
          name: 'Computer Networks & Security',
          semesterNumber: 4,
          credits: 4.0,
          type: 'THEORY'
        })
      });
      subjects = [(await newSubRes.json()).data];
    }
    const subject1 = subjects[0];

    // Second subject
    let subject2 = subjects[1];
    if (!subject2) {
      const deptsRes = await fetch(`${BASE_URL}/departments`, { headers: authHeaders });
      const dept = (await deptsRes.json()).data[0];
      const coursesRes = await fetch(`${BASE_URL}/courses`, { headers: authHeaders });
      const course = (await coursesRes.json()).data[0];

      const newSubRes = await fetch(`${BASE_URL}/subjects`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          departmentId: dept.id,
          courseId: course.id,
          code: `CS${Date.now().toString().slice(-4)}B`,
          name: 'Database Management Systems',
          semesterNumber: 4,
          credits: 4.0,
          type: 'THEORY'
        })
      });
      subject2 = (await newSubRes.json()).data;
    }

    // Faculty members (Need 2 faculty members)
    const facultyRes = await fetch(`${BASE_URL}/faculty`, { headers: authHeaders });
    let facultyList = (await facultyRes.json()).data;
    let faculty1 = facultyList.find(f => f.status === 'ACTIVE');
    if (!faculty1) {
      await fetch(`${BASE_URL}/faculty/${facultyList[0].id}/status`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({ status: 'ACTIVE' })
      });
      faculty1 = (await (await fetch(`${BASE_URL}/faculty/${facultyList[0].id}`, { headers: authHeaders })).json()).data;
    }

    let faculty2 = facultyList.filter(f => f.id !== faculty1.id).find(f => f.status === 'ACTIVE');
    if (!faculty2) {
      // Onboard a second faculty member
      const deptsRes = await fetch(`${BASE_URL}/departments`, { headers: authHeaders });
      const dept = (await deptsRes.json()).data[0];
      const suf = Date.now().toString().slice(-4);
      const newFacRes = await fetch(`${BASE_URL}/faculty`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          employeeId: `FAC_NET_${suf}`,
          firstName: 'Anand',
          lastName: 'Krishnan',
          email: `anand.${suf}@institution.edu`,
          designation: 'Associate Professor',
          qualification: 'Ph.D. in Computer Networks',
          joiningDate: '2024-07-01',
          primaryDepartmentId: dept.id
        })
      });
      faculty2 = (await newFacRes.json()).data;
    }

    console.log(`✓ Prerequisites Loaded:`);
    console.log(`  - Academic Year: [${academicYear.code}] (ID: ${academicYear.id})`);
    console.log(`  - Semester:      Sem ${semester.semester_number} (${semester.type}) (ID: ${semester.id})`);
    console.log(`  - Section A:     [${sectionA.name}] (ID: ${sectionA.id}) | Section B: [${sectionB.name}] (ID: ${sectionB.id})`);
    console.log(`  - Subject 1:     [${subject1.code}] "${subject1.name}" (ID: ${subject1.id})`);
    console.log(`  - Subject 2:     [${subject2.code}] "${subject2.name}" (ID: ${subject2.id})`);
    console.log(`  - Faculty 1:     [${faculty1.employee_id}] ${faculty1.first_name} ${faculty1.last_name} (ID: ${faculty1.id})`);
    console.log(`  - Faculty 2:     [${faculty2.employee_id}] ${faculty2.first_name} ${faculty2.last_name} (ID: ${faculty2.id})\n`);

    // ------------------------------------------------------------------
    // TEST 1: Create Master Timetable Header in DRAFT Status
    // ------------------------------------------------------------------
    console.log('TEST 1: Create Master Timetable in DRAFT Status (POST /timetables)...');
    const createTtRes = await fetch(`${BASE_URL}/timetables`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        academicYearId: academicYear.id,
        semesterId: semester.id,
        sectionId: sectionA.id,
        versionCode: 'v1.0',
        effectiveFrom: '2026-06-01'
      })
    });
    const createTtBody = await createTtRes.json();

    if (createTtRes.status !== 201 || !createTtBody.data.id) {
      throw new Error(`Failed to create timetable: ${JSON.stringify(createTtBody)}`);
    }
    const timetableA = createTtBody.data;
    console.log(`✓ Timetable created: ID ${timetableA.id}, Version: [${timetableA.version_code}], Status: [${timetableA.status}]\n`);

    // ------------------------------------------------------------------
    // TEST 2: Add Scheduled Slots (Monday & Tuesday Periods)
    // ------------------------------------------------------------------
    console.log('TEST 2: Schedule Valid Weekly Period Slots (POST /timetables/:id/slots)...');
    const slot1Payload = {
      subjectId: subject1.id,
      facultyId: faculty1.id,
      dayOfWeek: 'MONDAY',
      startTime: '09:00',
      endTime: '09:50',
      roomNumber: 'LH-101'
    };
    const addSlot1Res = await fetch(`${BASE_URL}/timetables/${timetableA.id}/slots`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(slot1Payload)
    });
    const addSlot1Body = await addSlot1Res.json();
    if (addSlot1Res.status !== 201) {
      throw new Error(`Failed to add slot 1: ${JSON.stringify(addSlot1Body)}`);
    }
    const slot1 = addSlot1Body.data;
    console.log(`✓ Slot 1 Scheduled: [${slot1.day_of_week}] ${slot1.start_time}-${slot1.end_time} in Room [${slot1.room_number}] (Faculty: ${slot1.faculty_name})`);

    const slot2Payload = {
      subjectId: subject2.id,
      facultyId: faculty2.id,
      dayOfWeek: 'TUESDAY',
      startTime: '10:00',
      endTime: '10:50',
      roomNumber: 'LH-101'
    };
    const addSlot2Res = await fetch(`${BASE_URL}/timetables/${timetableA.id}/slots`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(slot2Payload)
    });
    const addSlot2Body = await addSlot2Res.json();
    if (addSlot2Res.status !== 201) {
      throw new Error(`Failed to add slot 2: ${JSON.stringify(addSlot2Body)}`);
    }
    const slot2 = addSlot2Body.data;
    console.log(`✓ Slot 2 Scheduled: [${slot2.day_of_week}] ${slot2.start_time}-${slot2.end_time} in Room [${slot2.room_number}] (Faculty: ${slot2.faculty_name})\n`);

    // ------------------------------------------------------------------
    // TEST 3: Section Period Clash Conflict Shield
    // ------------------------------------------------------------------
    console.log('TEST 3: Section Period Collision Shield...');
    // Attempt to schedule another class for Section A at 09:20 - 10:10 on MONDAY (overlaps 09:00 - 09:50)
    const clashSlotRes = await fetch(`${BASE_URL}/timetables/${timetableA.id}/slots`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        subjectId: subject2.id,
        facultyId: faculty2.id,
        dayOfWeek: 'MONDAY',
        startTime: '09:20',
        endTime: '10:10',
        roomNumber: 'LH-102'
      })
    });
    const clashSlotBody = await clashSlotRes.json();

    if (clashSlotRes.status === 409) {
      console.log(`✓ Section collision rejected (HTTP 409): ${clashSlotBody.error?.message || clashSlotBody.message}\n`);
    } else {
      throw new Error(`Expected HTTP 409 Conflict for section collision, received HTTP ${clashSlotRes.status}: ${JSON.stringify(clashSlotBody)}`);
    }

    // ------------------------------------------------------------------
    // TEST 4: Faculty Schedule Clash Conflict Shield
    // ------------------------------------------------------------------
    console.log('TEST 4: Faculty Overlapping Schedule Conflict Shield...');
    // Create a second timetable for Section B
    const createTtBRes = await fetch(`${BASE_URL}/timetables`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        academicYearId: academicYear.id,
        semesterId: semester.id,
        sectionId: sectionB.id,
        versionCode: 'v1.0',
        effectiveFrom: '2026-06-01'
      })
    });
    const timetableB = (await createTtBRes.json()).data;

    // Activate Timetable A first so its active allocations form hard institution-wide constraints
    await fetch(`${BASE_URL}/timetables/${timetableA.id}/activate`, {
      method: 'PATCH',
      headers: authHeaders
    });

    // Now try to schedule Faculty 1 in Section B on MONDAY 09:15 - 10:05 (overlaps Faculty 1's class in Section A at 09:00 - 09:50)
    const facClashRes = await fetch(`${BASE_URL}/timetables/${timetableB.id}/slots`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        subjectId: subject1.id,
        facultyId: faculty1.id,
        dayOfWeek: 'MONDAY',
        startTime: '09:15',
        endTime: '10:05',
        roomNumber: 'LH-201'
      })
    });
    const facClashBody = await facClashRes.json();

    if (facClashRes.status === 409) {
      console.log(`✓ Faculty collision rejected (HTTP 409): ${facClashBody.error?.message || facClashBody.message}\n`);
    } else {
      throw new Error(`Expected HTTP 409 Conflict for faculty clash, received HTTP ${facClashRes.status}: ${JSON.stringify(facClashBody)}`);
    }

    // ------------------------------------------------------------------
    // TEST 5: Room Double-Booking Clash Conflict Shield
    // ------------------------------------------------------------------
    console.log('TEST 5: Classroom / Lab Double-Booking Conflict Shield...');
    // Try to book the SAME room 'LH-101' for Section B with Faculty 2 on MONDAY 09:20 - 10:10 (Room is occupied by Section A)
    const roomClashRes = await fetch(`${BASE_URL}/timetables/${timetableB.id}/slots`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        subjectId: subject2.id,
        facultyId: faculty2.id,
        dayOfWeek: 'MONDAY',
        startTime: '09:20',
        endTime: '10:10',
        roomNumber: 'LH-101'
      })
    });
    const roomClashBody = await roomClashRes.json();

    if (roomClashRes.status === 409) {
      console.log(`✓ Room double-booking rejected (HTTP 409): ${roomClashBody.error?.message || roomClashBody.message}\n`);
    } else {
      throw new Error(`Expected HTTP 409 Conflict for room clash, received HTTP ${roomClashRes.status}: ${JSON.stringify(roomClashBody)}`);
    }

    // ------------------------------------------------------------------
    // TEST 6: Retrieve Formatted Timetable Grid & Slots
    // ------------------------------------------------------------------
    console.log('TEST 6: Retrieve Formatted Weekly Timetable Grid (GET /timetables/:id)...');
    const getTtRes = await fetch(`${BASE_URL}/timetables/${timetableA.id}`, { headers: authHeaders });
    const getTtBody = await getTtRes.json();

    if (getTtRes.status !== 200 || !getTtBody.data.grid) {
      throw new Error(`Failed to get timetable grid: ${JSON.stringify(getTtBody)}`);
    }
    const ttDetails = getTtBody.data;
    console.log(`✓ Weekly Grid Loaded for Section [${ttDetails.section_name}]:`);
    console.log(`  - Total Slots: ${ttDetails.slots.length}`);
    console.log(`  - Monday:    ${ttDetails.grid.MONDAY.length} period(s)`);
    console.log(`  - Tuesday:   ${ttDetails.grid.TUESDAY.length} period(s)`);
    console.log(`  - Wednesday: ${ttDetails.grid.WEDNESDAY.length} period(s)\n`);

    // ------------------------------------------------------------------
    // TEST 7: Versioning & Automatic Superseding Workflow
    // ------------------------------------------------------------------
    console.log('TEST 7: Timetable Versioning & Superseding Workflow...');
    // Create new revision v1.1 for Section A
    const createV2Res = await fetch(`${BASE_URL}/timetables`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        academicYearId: academicYear.id,
        semesterId: semester.id,
        sectionId: sectionA.id,
        versionCode: 'v1.1',
        effectiveFrom: '2026-07-01'
      })
    });
    const timetableV2 = (await createV2Res.json()).data;

    // Add a valid slot to v1.1
    await fetch(`${BASE_URL}/timetables/${timetableV2.id}/slots`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        subjectId: subject1.id,
        facultyId: faculty1.id,
        dayOfWeek: 'FRIDAY',
        startTime: '11:00',
        endTime: '11:50',
        roomNumber: 'LH-103'
      })
    });

    // Activate v1.1
    const activateV2Res = await fetch(`${BASE_URL}/timetables/${timetableV2.id}/activate`, {
      method: 'PATCH',
      headers: authHeaders
    });
    const activateV2Body = await activateV2Res.json();
    if (activateV2Res.status !== 200 || activateV2Body.data.status !== 'ACTIVE') {
      throw new Error(`Failed to activate v1.1: ${JSON.stringify(activateV2Body)}`);
    }
    console.log(`✓ Timetable v1.1 activated (ID: ${timetableV2.id}, Status: ACTIVE)`);

    // Check status of v1.0 -> should now be SUPERSEDED
    const checkV1Res = await fetch(`${BASE_URL}/timetables/${timetableA.id}`, { headers: authHeaders });
    const checkV1Body = await checkV1Res.json();
    if (checkV1Body.data.status !== 'SUPERSEDED') {
      throw new Error(`Expected v1.0 status to be SUPERSEDED, found: ${checkV1Body.data.status}`);
    }
    console.log(`✓ Prior version v1.0 automatically transitioned to [${checkV1Body.data.status}].\n`);

    // ------------------------------------------------------------------
    // TEST 8: Faculty & Room Weekly Schedules
    // ------------------------------------------------------------------
    console.log('TEST 8: Retrieve Faculty & Room Schedules...');
    const facSchedRes = await fetch(`${BASE_URL}/timetables/schedule/faculty/${faculty1.id}`, { headers: authHeaders });
    const facSched = (await facSchedRes.json()).data;
    console.log(`✓ Faculty Schedule retrieved: ${facSched.faculty.fullName} has ${facSched.totalWeeklyPeriods} active weekly period(s).`);

    const roomSchedRes = await fetch(`${BASE_URL}/timetables/schedule/room/LH-103`, { headers: authHeaders });
    const roomSched = (await roomSchedRes.json()).data;
    console.log(`✓ Room Schedule retrieved: Room [${roomSched.roomNumber}] has ${roomSched.totalWeeklyOccupancy} weekly period(s) booked.\n`);

    // ------------------------------------------------------------------
    // TEST 9: Active Deletion Guard & Cleanup
    // ------------------------------------------------------------------
    console.log('TEST 9: Deletion Protection Guard on Active Timetables...');
    // Attempt to delete active v1.1 timetable
    const delActiveRes = await fetch(`${BASE_URL}/timetables/${timetableV2.id}`, {
      method: 'DELETE',
      headers: authHeaders
    });
    const delActiveBody = await delActiveRes.json();

    if (delActiveRes.status === 400) {
      console.log(`✓ Deletion of active timetable blocked (HTTP 400): ${delActiveBody.error?.message || delActiveBody.message}`);
    } else {
      throw new Error(`Expected HTTP 400 on deleting active timetable, received HTTP ${delActiveRes.status}`);
    }

    // Deleting draft timetable B should succeed
    const delDraftRes = await fetch(`${BASE_URL}/timetables/${timetableB.id}`, {
      method: 'DELETE',
      headers: authHeaders
    });
    if (delDraftRes.status !== 200) {
      throw new Error(`Failed to delete draft timetable: ${await delDraftRes.text()}`);
    }
    console.log(`✓ DRAFT timetable successfully deleted.\n`);

    // ------------------------------------------------------------------
    // TEST 10: Security Guard & Audit Log Verification
    // ------------------------------------------------------------------
    console.log('TEST 10: Unauthenticated Guard & Audit Trail Verification...');
    const unauthRes = await fetch(`${BASE_URL}/timetables`);
    if (unauthRes.status === 401) {
      console.log('✓ Unauthenticated request rejected with HTTP 401 Unauthorized.');
    } else {
      throw new Error(`Expected HTTP 401, received HTTP ${unauthRes.status}`);
    }

    const [auditRows] = await pool.query(
      `SELECT action, entity_type, entity_id, created_at 
       FROM audit_logs 
       WHERE entity_type IN ('TIMETABLE', 'TIMETABLE_SLOT')
       ORDER BY id DESC 
       LIMIT 5;`
    );
    console.log(`✓ Found ${auditRows.length} recent timetable audit logs:`);
    auditRows.forEach(log => {
      console.log(`  - [${log.action}] on ${log.entity_type} (ID: ${log.entity_id}) at ${log.created_at}`);
    });

    console.log('\n========================================================');
    console.log('ALL PHASE 9 VERIFICATION TESTS PASSED SUCCESSFULLY (10/10)!');
    console.log('========================================================\n');

  } catch (error) {
    console.error('\n❌ PHASE 9 VERIFICATION FAILED:');
    console.error(error);
    process.exitCode = 1;
  } finally {
    server.close();
    await pool.end();
  }
}

runTimetableTests();
