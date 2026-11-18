/**
 * Phase 7 Verification Test Suite: Faculty & Workload Allocation Subsystem
 */

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const { pool } = require('../src/config/database');
const app = require('../src/app');

const TEST_PORT = 5995;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}/api/v1`;

async function runFacultyTests() {
  console.log('========================================================');
  console.log('PHASE 7: FACULTY & WORKLOAD ALLOCATION VERIFICATION');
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
    // 1. GATHER PREREQUISITES FROM PHASE 5
    // ------------------------------------------------------------------
    console.log('1. Loading Department Prerequisites...');
    const deptsRes = await fetch(`${BASE_URL}/departments`, { headers: authHeaders });
    const depts = (await deptsRes.json()).data;
    if (!depts.length) throw new Error('No departments available');
    const primaryDept = depts[0];

    // Create a secondary department for cross-departmental allocation test
    const secDeptCode = `AIDS_${Date.now().toString().slice(-4)}`;
    const createSecDeptRes = await fetch(`${BASE_URL}/departments`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        code: secDeptCode,
        name: 'Artificial Intelligence & Data Science',
        status: 'ACTIVE'
      })
    });
    const secDept = (await createSecDeptRes.json()).data;
    console.log(`Primary Dept: ${primaryDept.code}, Secondary Dept: ${secDept.code}\n`);

    // ------------------------------------------------------------------
    // TEST 1: Onboard Faculty Member
    // ------------------------------------------------------------------
    console.log('TEST 1: Onboard New Faculty Member...');
    const uniqueSuffix = Date.now().toString().slice(-4);
    const employeeId = `FAC_CS_${uniqueSuffix}`;
    const facultyEmail = `prof.${uniqueSuffix}@institution.edu`;

    const onboardPayload = {
      employeeId,
      firstName: 'Meenakshi',
      lastName: 'Sundaram',
      email: facultyEmail,
      phoneNumber: '9845099999',
      designation: 'Associate Professor',
      qualification: 'Ph.D in Computer Science, M.Tech (AI)',
      joiningDate: '2024-06-01',
      specialization: 'Artificial Intelligence, Neural Networks',
      employmentType: 'PERMANENT',
      primaryDepartmentId: primaryDept.id
    };

    const onboardRes = await fetch(`${BASE_URL}/faculty`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(onboardPayload)
    });
    const onboardBody = await onboardRes.json();
    console.log(`Onboard Status: ${onboardRes.status}`, `EmpID: ${onboardBody.data?.employee_id}`);
    if (onboardRes.status !== 201) throw new Error(`Onboard Failed: ${JSON.stringify(onboardBody)}`);
    const facultyId = onboardBody.data.id;
    console.log('Faculty ID:', facultyId);
    console.log('Primary Dept:', onboardBody.data.departments[0]?.department_name);
    console.log('PASSED: Faculty onboarded and user credentials provisioned.\n');

    // ------------------------------------------------------------------
    // TEST 2: Duplicate Employee ID Shield
    // ------------------------------------------------------------------
    console.log('TEST 2: Duplicate Employee ID Shield...');
    const dupRes = await fetch(`${BASE_URL}/faculty`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        ...onboardPayload,
        email: `different.prof.${uniqueSuffix}@institution.edu`
      })
    });
    console.log(`Duplicate EmpID Status: ${dupRes.status} (Expected: 409)`);
    if (dupRes.status !== 409) throw new Error('Expected 409 Conflict on duplicate Employee ID');
    console.log('PASSED: Duplicate employee ID blocked.\n');

    // ------------------------------------------------------------------
    // TEST 3: Faculty Directory Search & Detail
    // ------------------------------------------------------------------
    console.log('TEST 3: Faculty Directory Search & Detail Query...');
    const searchRes = await fetch(`${BASE_URL}/faculty?search=Meenakshi`, { headers: authHeaders });
    const searchBody = await searchRes.json();
    console.log(`Search Status: ${searchRes.status}`, `Matches: ${searchBody.data.length}`);
    if (searchRes.status !== 200 || searchBody.data.length === 0) throw new Error('Search failed');

    const getRes = await fetch(`${BASE_URL}/faculty/${facultyId}`, { headers: authHeaders });
    const getBody = await getRes.json();
    console.log(`Get Faculty Status: ${getRes.status}`, `${getBody.data.first_name} ${getBody.data.last_name} (${getBody.data.designation})`);
    if (getRes.status !== 200 || getBody.data.employee_id !== employeeId) throw new Error('Get profile failed');
    console.log('PASSED: Search and detail endpoints verified.\n');

    // ------------------------------------------------------------------
    // TEST 4: Faculty Profile Update
    // ------------------------------------------------------------------
    console.log('TEST 4: Faculty Profile Update...');
    const updateRes = await fetch(`${BASE_URL}/faculty/${facultyId}`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        designation: 'Professor',
        specialization: 'Deep Learning, NLP & Autonomous Robotics'
      })
    });
    const updateBody = await updateRes.json();
    console.log(`Update Status: ${updateRes.status}`, `Designation: ${updateBody.data.designation}`);
    if (updateRes.status !== 200 || updateBody.data.designation !== 'Professor') throw new Error('Update failed');
    console.log('PASSED: Professional profile updated successfully.\n');

    // ------------------------------------------------------------------
    // TEST 5: Secondary Cross-Department Allocation
    // ------------------------------------------------------------------
    console.log('TEST 5: Secondary Department Allocation...');
    const allocRes = await fetch(`${BASE_URL}/faculty/${facultyId}/departments`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        departmentId: secDept.id,
        isPrimary: false,
        assignedDate: '2026-07-01'
      })
    });
    const allocBody = await allocRes.json();
    console.log(`Allocate Secondary Dept Status: ${allocRes.status}`, `Total Allocations: ${allocBody.data.length}`);
    if (allocRes.status !== 201 || allocBody.data.length !== 2) throw new Error('Secondary allocation failed');

    const primaryAlloc = allocBody.data.find(d => d.is_primary === 1 || d.is_primary === true);
    const secondaryAlloc = allocBody.data.find(d => d.is_primary === 0 || d.is_primary === false);
    console.log(`Primary Dept: ${primaryAlloc.department_code}, Secondary Dept: ${secondaryAlloc.department_code}`);
    if (!primaryAlloc || !secondaryAlloc) throw new Error('Primary/Secondary allocation integrity violated');
    console.log('PASSED: Cross-departmental teaching allocation verified.\n');

    // ------------------------------------------------------------------
    // TEST 6: Employment Status Transition
    // ------------------------------------------------------------------
    console.log('TEST 6: Employment Status Transition...');
    const statusRes = await fetch(`${BASE_URL}/faculty/${facultyId}/status`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ status: 'ON_LEAVE' })
    });
    const statusBody = await statusRes.json();
    console.log(`Status Transition: ${statusRes.status}`, statusBody.data.status);
    if (statusRes.status !== 200 || statusBody.data.status !== 'ON_LEAVE') throw new Error('Status transition failed');
    console.log('PASSED: Faculty employment status lifecycle validated.\n');

    // ------------------------------------------------------------------
    // TEST 7: RBAC Access Protection
    // ------------------------------------------------------------------
    console.log('TEST 7: Unauthenticated Route Guard...');
    const noAuthRes = await fetch(`${BASE_URL}/faculty`);
    console.log(`Unauthenticated Request Status: ${noAuthRes.status} (Expected: 401)`);
    if (noAuthRes.status !== 401) throw new Error('Expected 401 on unauthenticated route');
    console.log('PASSED: Faculty routes guarded by authentication.\n');

    console.log('========================================================');
    console.log('>>> ALL 7 FACULTY & WORKLOAD TESTS PASSED! <<<');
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

runFacultyTests();

