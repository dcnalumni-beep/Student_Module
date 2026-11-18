/**
 * Phase 8 Verification Test Suite: Curriculum & Teaching Assignment Management
 */

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const { pool } = require('../src/config/database');
const app = require('../src/app');

const TEST_PORT = 5996;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}/api/v1`;

async function runCurriculumTests() {
  console.log('========================================================');
  console.log('PHASE 8: CURRICULUM & TEACHING ASSIGNMENT VERIFICATION');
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
    console.log('✓ Administrator authenticated successfully. Bearer token acquired.\n');

    // ------------------------------------------------------------------
    // 1. GATHER PREREQUISITES FROM PRIOR PHASES
    // ------------------------------------------------------------------
    console.log('1. Loading Subsystem Prerequisites (Dept, Course, Semester, Section, Faculty)...');

    // Departments
    const deptsRes = await fetch(`${BASE_URL}/departments`, { headers: authHeaders });
    const depts = (await deptsRes.json()).data;
    if (!depts || depts.length === 0) throw new Error('No departments available');

    // Courses
    const coursesRes = await fetch(`${BASE_URL}/courses`, { headers: authHeaders });
    const courses = (await coursesRes.json()).data;
    if (!courses || courses.length === 0) throw new Error('No courses available');
    const course = courses[0];

    // Align department with course
    const department = depts.find(d => d.id === course.department_id) || depts[0];

    // Semesters
    const semsRes = await fetch(`${BASE_URL}/semesters`, { headers: authHeaders });
    const semesters = (await semsRes.json()).data;
    if (!semesters || semesters.length === 0) throw new Error('No semesters available');
    const semester = semesters[0];

    // Sections
    const secsRes = await fetch(`${BASE_URL}/sections`, { headers: authHeaders });
    const sections = (await secsRes.json()).data;
    if (!sections || sections.length === 0) throw new Error('No sections available');
    const section = sections[0];

    // Faculty members (find active or activate)
    const facultyRes = await fetch(`${BASE_URL}/faculty`, { headers: authHeaders });
    const facultyList = (await facultyRes.json()).data;
    if (!facultyList || facultyList.length === 0) throw new Error('No faculty members available');
    
    let faculty = facultyList.find(f => f.status === 'ACTIVE');
    if (!faculty) {
      await fetch(`${BASE_URL}/faculty/${facultyList[0].id}/status`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({ status: 'ACTIVE' })
      });
      const refetched = await fetch(`${BASE_URL}/faculty/${facultyList[0].id}`, { headers: authHeaders });
      faculty = (await refetched.json()).data;
    }

    console.log(`✓ Prerequisites Verified:`);
    console.log(`  - Department: [${department.code}] ${department.name} (ID: ${department.id})`);
    console.log(`  - Course:     [${course.code}] ${course.name} (ID: ${course.id})`);
    console.log(`  - Semester:   Sem ${semester.semester_number} (${semester.type}) (ID: ${semester.id})`);
    console.log(`  - Section:    [${section.name}] (ID: ${section.id})`);
    console.log(`  - Faculty:    [${faculty.employee_id}] ${faculty.first_name} ${faculty.last_name} (ID: ${faculty.id}, Status: ${faculty.status})\n`);

    // ------------------------------------------------------------------
    // TEST 1: Create a Curriculum Subject
    // ------------------------------------------------------------------
    console.log('TEST 1: Create a Curriculum Subject (POST /subjects)...');
    const suffix = Date.now().toString().slice(-4);
    const subjectCode = `CS80${suffix}`;
    const subjectPayload = {
      departmentId: department.id,
      courseId: course.id,
      code: subjectCode,
      name: 'Advanced Distributed Systems & Cloud Infrastructure',
      semesterNumber: 6,
      credits: 4.0,
      type: 'THEORY',
      maxInternalMarks: 40,
      maxExternalMarks: 60,
      syllabusSummary: 'Comprehensive study of distributed consensus, Raft, Paxos, cloud microservices, and RPC.'
    };

    const createSubRes = await fetch(`${BASE_URL}/subjects`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(subjectPayload)
    });
    const createSubBody = await createSubRes.json();

    if (createSubRes.status !== 201 || !createSubBody.data.id) {
      throw new Error(`Failed to create subject: ${JSON.stringify(createSubBody)}`);
    }
    const createdSubject = createSubBody.data;
    console.log(`✓ Subject created: [${createdSubject.code}] "${createdSubject.name}" (ID: ${createdSubject.id}, Credits: ${createdSubject.credits}, Total Marks: ${createdSubject.total_marks})\n`);

    // ------------------------------------------------------------------
    // TEST 2: Duplicate Subject Code Shield
    // ------------------------------------------------------------------
    console.log('TEST 2: Duplicate Subject Code Shield...');
    const dupSubRes = await fetch(`${BASE_URL}/subjects`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(subjectPayload)
    });
    const dupSubBody = await dupSubRes.json();

    if (dupSubRes.status === 409) {
      console.log(`✓ Conflict correctly rejected (HTTP 409): ${dupSubBody.error?.message || dupSubBody.message}\n`);
    } else {
      throw new Error(`Expected HTTP 409 Conflict, received HTTP ${dupSubRes.status}: ${JSON.stringify(dupSubBody)}`);
    }

    // ------------------------------------------------------------------
    // TEST 3: List & Filter Subjects
    // ------------------------------------------------------------------
    console.log('TEST 3: List & Filter Curriculum Subjects (GET /subjects)...');
    const listSubRes = await fetch(`${BASE_URL}/subjects?courseId=${course.id}&semesterNumber=6`, {
      headers: authHeaders
    });
    const listSubBody = await listSubRes.json();

    if (listSubRes.status !== 200 || !Array.isArray(listSubBody.data)) {
      throw new Error(`Failed to list subjects: ${JSON.stringify(listSubBody)}`);
    }
    const foundSubject = listSubBody.data.find(s => s.id === createdSubject.id);
    if (!foundSubject) {
      throw new Error(`Created subject ID [${createdSubject.id}] not found in filtered list.`);
    }
    console.log(`✓ Subject list retrieved. Total subjects matching filter: ${listSubBody.meta.totalRecords}\n`);

    // ------------------------------------------------------------------
    // TEST 4: Update Subject Syllabus & Credits
    // ------------------------------------------------------------------
    console.log('TEST 4: Update Subject Details (PUT /subjects/:id)...');
    const updateSubRes = await fetch(`${BASE_URL}/subjects/${createdSubject.id}`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        credits: 4.5,
        syllabusSummary: 'Updated syllabus including gRPC, Kubernetes orchestration, and Kafka streams.'
      })
    });
    const updateSubBody = await updateSubRes.json();

    if (updateSubRes.status !== 200 || parseFloat(updateSubBody.data.credits) !== 4.5) {
      throw new Error(`Failed to update subject: ${JSON.stringify(updateSubBody)}`);
    }
    console.log(`✓ Subject updated: Credits revised to ${updateSubBody.data.credits}\n`);

    // ------------------------------------------------------------------
    // TEST 5: Allocate Faculty to Subject, Semester, and Section
    // ------------------------------------------------------------------
    console.log('TEST 5: Allocate Faculty to Subject, Semester, and Section (POST /teaching-allocations)...');
    const allocPayload = {
      facultyId: faculty.id,
      subjectId: createdSubject.id,
      semesterId: semester.id,
      sectionId: section.id,
      isCoordinator: true
    };

    const allocRes = await fetch(`${BASE_URL}/teaching-allocations`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(allocPayload)
    });
    const allocBody = await allocRes.json();

    if (allocRes.status !== 201 || !allocBody.data.id) {
      throw new Error(`Failed to allocate teaching: ${JSON.stringify(allocBody)}`);
    }
    const allocation = allocBody.data;
    console.log(`✓ Teaching allocated successfully: Allocation ID: ${allocation.id}`);
    console.log(`  Faculty: [${allocation.employee_id}] ${allocation.faculty_first_name} ${allocation.faculty_last_name}`);
    console.log(`  Subject: [${allocation.subject_code}] ${allocation.subject_name}`);
    console.log(`  Section: [${allocation.section_name}] | Semester: Sem ${allocation.semester_number} (${allocation.semester_type})`);
    console.log(`  Course Coordinator: ${allocation.is_coordinator ? 'YES' : 'NO'}\n`);

    // ------------------------------------------------------------------
    // TEST 6: Duplicate Teaching Allocation Shield
    // ------------------------------------------------------------------
    console.log('TEST 6: Duplicate Teaching Assignment Shield...');
    const dupAllocRes = await fetch(`${BASE_URL}/teaching-allocations`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(allocPayload)
    });
    const dupAllocBody = await dupAllocRes.json();

    if (dupAllocRes.status === 409) {
      console.log(`✓ Duplicate assignment blocked (HTTP 409): ${dupAllocBody.error?.message || dupAllocBody.message}\n`);
    } else {
      throw new Error(`Expected HTTP 409 Conflict, received HTTP ${dupAllocRes.status}: ${JSON.stringify(dupAllocBody)}`);
    }

    // ------------------------------------------------------------------
    // TEST 7: Retrieve Faculty Workload & Allocation Metrics
    // ------------------------------------------------------------------
    console.log('TEST 7: Retrieve Faculty Workload Metrics (GET /faculty/:id/workload)...');
    const workloadRes = await fetch(`${BASE_URL}/faculty/${faculty.id}/workload?semesterId=${semester.id}`, {
      headers: authHeaders
    });
    const workloadBody = await workloadRes.json();

    if (workloadRes.status !== 200 || !workloadBody.data.workload) {
      throw new Error(`Failed to get faculty workload: ${JSON.stringify(workloadBody)}`);
    }
    const wl = workloadBody.data.workload;
    console.log(`✓ Workload metrics retrieved for ${workloadBody.data.faculty.fullName}:`);
    console.log(`  - Assigned Sections Count:  ${wl.assignedSectionsCount}`);
    console.log(`  - Distinct Subjects Count:   ${wl.distinctSubjectsCount}`);
    console.log(`  - Total Weekly Credit Hours: ${wl.totalWeeklyCredits}\n`);

    // ------------------------------------------------------------------
    // TEST 8: Subject Soft-Deletion Protection Shield
    // ------------------------------------------------------------------
    console.log('TEST 8: Subject Deletion Protection Shield...');
    // Attempting to delete subject with active allocation must be blocked
    const delBlockedRes = await fetch(`${BASE_URL}/subjects/${createdSubject.id}`, {
      method: 'DELETE',
      headers: authHeaders
    });
    const delBlockedBody = await delBlockedRes.json();

    if (delBlockedRes.status === 409) {
      console.log(`✓ Subject deletion blocked due to active allocation (HTTP 409): ${delBlockedBody.error?.message || delBlockedBody.message}`);
    } else {
      throw new Error(`Expected HTTP 409 on deleting allocated subject, received HTTP ${delBlockedRes.status}: ${JSON.stringify(delBlockedBody)}`);
    }

    // Now remove the teaching allocation
    const delAllocRes = await fetch(`${BASE_URL}/teaching-allocations/${allocation.id}`, {
      method: 'DELETE',
      headers: authHeaders
    });
    const delAllocBody = await delAllocRes.json();
    if (delAllocRes.status !== 200) {
      throw new Error(`Failed to remove teaching allocation: ${JSON.stringify(delAllocBody)}`);
    }
    console.log(`✓ Teaching allocation successfully unassigned.`);

    // Now deleting subject should succeed
    const delSubRes = await fetch(`${BASE_URL}/subjects/${createdSubject.id}`, {
      method: 'DELETE',
      headers: authHeaders
    });
    const delSubBody = await delSubRes.json();
    if (delSubRes.status !== 200) {
      throw new Error(`Failed to delete subject after allocation removal: ${JSON.stringify(delSubBody)}`);
    }
    console.log(`✓ Subject [${createdSubject.code}] successfully soft-deleted.\n`);

    // ------------------------------------------------------------------
    // TEST 9: Unauthenticated Security Guard
    // ------------------------------------------------------------------
    console.log('TEST 9: Unauthenticated Access Security Guard...');
    const unauthRes = await fetch(`${BASE_URL}/subjects`);
    if (unauthRes.status === 401) {
      console.log('✓ Unauthenticated request rejected with HTTP 401 Unauthorized.\n');
    } else {
      throw new Error(`Expected HTTP 401, received HTTP ${unauthRes.status}`);
    }

    // ------------------------------------------------------------------
    // TEST 10: Audit Log Verification
    // ------------------------------------------------------------------
    console.log('TEST 10: Audit Trail Verification for Curriculum Actions...');
    const [auditRows] = await pool.query(
      `SELECT action, entity_type, entity_id, created_at 
       FROM audit_logs 
       WHERE entity_type IN ('SUBJECT', 'FACULTY_SUBJECT_ALLOCATION')
       ORDER BY id DESC 
       LIMIT 5;`
    );
    console.log(`✓ Found ${auditRows.length} recent curriculum audit logs:`);
    auditRows.forEach(log => {
      console.log(`  - [${log.action}] on ${log.entity_type} (ID: ${log.entity_id}) at ${log.created_at}`);
    });

    console.log('\n========================================================');
    console.log('ALL PHASE 8 VERIFICATION TESTS PASSED SUCCESSFULLY (10/10)!');
    console.log('========================================================\n');

  } catch (error) {
    console.error('\n❌ PHASE 8 VERIFICATION FAILED:');
    console.error(error);
    process.exitCode = 1;
  } finally {
    server.close();
    await pool.end();
  }
}

runCurriculumTests();
