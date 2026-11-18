/**
 * Phase 5 Verification Test Suite: Academic Hierarchy Subsystem
 */

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const { pool } = require('../src/config/database');
const app = require('../src/app');

const TEST_PORT = 5997;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}/api/v1`;

async function runAcademicTests() {
  console.log('========================================================');
  console.log('PHASE 5: ACADEMIC HIERARCHY SUBSYSTEM VERIFICATION');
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
    console.log('Authenticated successfully. Token acquired.\n');

    // ------------------------------------------------------------------
    // TEST 1: Department Operations
    // ------------------------------------------------------------------
    console.log('TEST 1: Department Creation & Management...');
    const deptCode = `CSE_${Date.now().toString().slice(-4)}`;
    const createDeptRes = await fetch(`${BASE_URL}/departments`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        code: deptCode,
        name: 'Computer Science and Engineering',
        status: 'ACTIVE'
      })
    });
    const createDeptBody = await createDeptRes.json();
    console.log(`Create Dept Status: ${createDeptRes.status}`, createDeptBody.data?.code);
    if (createDeptRes.status !== 201) throw new Error(`Create Dept Failed: ${JSON.stringify(createDeptBody)}`);
    const deptId = createDeptBody.data.id;

    // Duplicate Department Code Guard
    const dupDeptRes = await fetch(`${BASE_URL}/departments`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        code: deptCode,
        name: 'Duplicate Dept'
      })
    });
    console.log(`Duplicate Code Status: ${dupDeptRes.status} (Expected: 409)`);
    if (dupDeptRes.status !== 409) throw new Error('Expected 409 Conflict on duplicate code');

    // Update Department
    const updateDeptRes = await fetch(`${BASE_URL}/departments/${deptId}`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        name: 'Department of Computer Science & Engineering'
      })
    });
    const updateDeptBody = await updateDeptRes.json();
    console.log(`Update Dept Status: ${updateDeptRes.status}`, updateDeptBody.data?.name);
    if (updateDeptRes.status !== 200) throw new Error('Update Dept Failed');
    console.log('PASSED: Department lifecycle verified.\n');

    // ------------------------------------------------------------------
    // TEST 2: Course Operations
    // ------------------------------------------------------------------
    console.log('TEST 2: Course / Program Management...');
    const courseCode = `BE_CS_${Date.now().toString().slice(-4)}`;
    const createCourseRes = await fetch(`${BASE_URL}/courses`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        departmentId: deptId,
        code: courseCode,
        name: 'Bachelor of Engineering in Computer Science',
        durationYears: 4,
        totalSemesters: 8,
        degreeLevel: 'UNDERGRADUATE'
      })
    });
    const createCourseBody = await createCourseRes.json();
    console.log(`Create Course Status: ${createCourseRes.status}`, createCourseBody.data?.code);
    if (createCourseRes.status !== 201) throw new Error(`Create Course Failed: ${JSON.stringify(createCourseBody)}`);
    const courseId = createCourseBody.data.id;

    // List Courses Filtered by Department
    const listCoursesRes = await fetch(`${BASE_URL}/courses?departmentId=${deptId}`, {
      headers: authHeaders
    });
    const listCoursesBody = await listCoursesRes.json();
    console.log(`List Courses Status: ${listCoursesRes.status}`, `Count: ${listCoursesBody.data.length}`);
    if (listCoursesRes.status !== 200 || listCoursesBody.data.length === 0) throw new Error('List Courses Failed');
    console.log('PASSED: Course created and linked to department.\n');

    // ------------------------------------------------------------------
    // TEST 3: Department Deletion Cascade Guard
    // ------------------------------------------------------------------
    console.log('TEST 3: Department Deletion Integrity Protection...');
    const delDeptRes = await fetch(`${BASE_URL}/departments/${deptId}`, {
      method: 'DELETE',
      headers: authHeaders
    });
    console.log(`Delete Dept with Active Course Status: ${delDeptRes.status} (Expected: 409)`);
    if (delDeptRes.status !== 409) throw new Error('Expected 409 Conflict when deleting department with active courses');
    console.log('PASSED: Cascade deletion guard blocked invalid department purge.\n');

    // ------------------------------------------------------------------
    // TEST 4: Academic Year Management
    // ------------------------------------------------------------------
    console.log('TEST 4: Academic Year Management & Current Year Singleton...');
    const ayCode = '2026-2027';
    let ayId;

    // Check if 2026-2027 already exists from previous runs or seed
    const listAyRes = await fetch(`${BASE_URL}/academic-years`, { headers: authHeaders });
    const listAyBody = await listAyRes.json();
    const existingAy = listAyBody.data.find(y => y.code === ayCode);

    if (existingAy) {
      ayId = existingAy.id;
      console.log(`Academic year [${ayCode}] already exists with ID ${ayId}`);
    } else {
      const createAyRes = await fetch(`${BASE_URL}/academic-years`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          code: ayCode,
          startDate: '2026-07-01',
          endDate: '2027-06-30',
          isCurrent: true
        })
      });
      const createAyBody = await createAyRes.json();
      console.log(`Create Academic Year Status: ${createAyRes.status}`, createAyBody.data?.code);
      if (createAyRes.status !== 201) throw new Error('Create Academic Year Failed');
      ayId = createAyBody.data.id;
    }

    // Set as Current Year
    const setCurrentRes = await fetch(`${BASE_URL}/academic-years/${ayId}/set-current`, {
      method: 'PATCH',
      headers: authHeaders
    });
    const setCurrentBody = await setCurrentRes.json();
    console.log(`Set Current Status: ${setCurrentRes.status}`, setCurrentBody.message);
    if (setCurrentRes.status !== 200 || !setCurrentBody.data.is_current) {
      throw new Error('Set Current Academic Year Failed');
    }
    console.log('PASSED: Academic year established as active singleton.\n');

    // ------------------------------------------------------------------
    // TEST 5: Semester Management
    // ------------------------------------------------------------------
    console.log('TEST 5: Semester Creation & Status Transitions...');
    const createSemRes = await fetch(`${BASE_URL}/semesters`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        academicYearId: ayId,
        courseId,
        semesterNumber: 1,
        type: 'ODD',
        startDate: '2026-07-15',
        endDate: '2026-12-15',
        status: 'UPCOMING'
      })
    });
    const createSemBody = await createSemRes.json();
    console.log(`Create Semester Status: ${createSemRes.status}`, `Term: ${createSemBody.data?.semester_number}`);
    if (createSemRes.status !== 201) throw new Error(`Create Semester Failed: ${JSON.stringify(createSemBody)}`);
    const semId = createSemBody.data.id;

    // Transition Semester Status: UPCOMING -> ACTIVE
    const transSemRes = await fetch(`${BASE_URL}/semesters/${semId}/status`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ status: 'ACTIVE' })
    });
    const transSemBody = await transSemRes.json();
    console.log(`Semester Status Transition: ${transSemRes.status}`, transSemBody.data?.status);
    if (transSemRes.status !== 200 || transSemBody.data.status !== 'ACTIVE') {
      throw new Error('Semester Status Transition Failed');
    }
    console.log('PASSED: Semester lifecycle and status progression verified.\n');

    // ------------------------------------------------------------------
    // TEST 6: Batch / Cohort & Section Management
    // ------------------------------------------------------------------
    console.log('TEST 6: Batch and Section Capacity Management...');
    const createBatchRes = await fetch(`${BASE_URL}/batches`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        courseId,
        name: 'Cohort 2026-2030',
        admissionYear: 2026,
        graduationYear: 2030,
        currentSemesterId: semId
      })
    });
    const createBatchBody = await createBatchRes.json();
    console.log(`Create Batch Status: ${createBatchRes.status}`, createBatchBody.data?.name);
    if (createBatchRes.status !== 201) throw new Error(`Create Batch Failed: ${JSON.stringify(createBatchBody)}`);
    const batchId = createBatchBody.data.id;

    // Create Section "A" with capacity 60
    const createSecRes = await fetch(`${BASE_URL}/sections`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        batchId,
        name: 'A',
        capacity: 60
      })
    });
    const createSecBody = await createSecRes.json();
    console.log(`Create Section Status: ${createSecRes.status}`, `Section ${createSecBody.data?.name} (Cap: ${createSecBody.data?.capacity})`);
    if (createSecRes.status !== 201) throw new Error(`Create Section Failed: ${JSON.stringify(createSecBody)}`);
    const sectionId = createSecBody.data.id;

    // Update Section Capacity
    const updateSecRes = await fetch(`${BASE_URL}/sections/${sectionId}`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({ capacity: 65 })
    });
    const updateSecBody = await updateSecRes.json();
    console.log(`Update Section Capacity: ${updateSecRes.status}`, `New Cap: ${updateSecBody.data?.capacity}`);
    if (updateSecRes.status !== 200 || updateSecBody.data.capacity !== 65) {
      throw new Error('Update Section Failed');
    }
    console.log('PASSED: Batch and Section capacity verified.\n');

    // ------------------------------------------------------------------
    // TEST 7: RBAC Access Protection
    // ------------------------------------------------------------------
    console.log('TEST 7: Unauthenticated Request Guard...');
    const noAuthRes = await fetch(`${BASE_URL}/departments`);
    console.log(`Unauthenticated Request Status: ${noAuthRes.status} (Expected: 401)`);
    if (noAuthRes.status !== 401) throw new Error('Expected 401 on unauthenticated route');
    console.log('PASSED: Academic routes guarded by authentication.\n');

    console.log('========================================================');
    console.log('>>> ALL 7 ACADEMIC HIERARCHY TESTS PASSED! <<<');
    console.log('========================================================');

  } catch (err) {
    console.error('\nTEST SUITE FAILED:', err);
    process.exit(1);
  } finally {
    server.close(async () => {
      await pool.end();
      console.log('Test server and MySQL pool closed cleanly.');
    });
  }
}

runAcademicTests();

