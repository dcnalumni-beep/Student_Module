/**
 * Phase 6 Verification Test Suite: Student Demographic & Progression Subsystem
 */

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const { pool } = require('../src/config/database');
const app = require('../src/app');

const TEST_PORT = 5996;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}/api/v1`;

async function runStudentTests() {
  console.log('========================================================');
  console.log('PHASE 6: STUDENT DEMOGRAPHIC & PROGRESSION VERIFICATION');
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
    console.log('1. Loading Institutional Hierarchy Prerequisites...');
    const deptsRes = await fetch(`${BASE_URL}/departments`, { headers: authHeaders });
    const depts = (await deptsRes.json()).data;
    if (!depts.length) throw new Error('No departments available');
    const dept = depts[0];

    const coursesRes = await fetch(`${BASE_URL}/courses?departmentId=${dept.id}`, { headers: authHeaders });
    const courses = (await coursesRes.json()).data;
    if (!courses.length) throw new Error('No courses available for department');
    const course = courses[0];

    const ayRes = await fetch(`${BASE_URL}/academic-years`, { headers: authHeaders });
    const ays = (await ayRes.json()).data;
    const ay = ays.find(y => y.is_current) || ays[0];

    const semRes = await fetch(`${BASE_URL}/semesters?courseId=${course.id}`, { headers: authHeaders });
    const sems = (await semRes.json()).data;
    const sem1 = sems.find(s => s.semester_number === 1) || sems[0];

    const batchRes = await fetch(`${BASE_URL}/batches?courseId=${course.id}`, { headers: authHeaders });
    const batches = (await batchRes.json()).data;
    if (!batches.length) throw new Error('No batches available for course');
    const batch = batches[0];

    const secRes = await fetch(`${BASE_URL}/sections?batchId=${batch.id}`, { headers: authHeaders });
    const secs = (await secRes.json()).data;
    if (!secs.length) throw new Error('No sections available for batch');
    const section = secs[0];

    console.log(`Using Dept: ${dept.code}, Course: ${course.code}, Batch: ${batch.name}, Section: ${section.name}\n`);

    // ------------------------------------------------------------------
    // TEST 1: Register Student Admission
    // ------------------------------------------------------------------
    console.log('TEST 1: Register New Student Admission...');
    const uniqueSuffix = Date.now().toString().slice(-4);
    const usn = `1MS26CS${uniqueSuffix}`;
    const studentEmail = `student.${uniqueSuffix}@institution.edu`;

    const admissionPayload = {
      departmentId: dept.id,
      courseId: course.id,
      batchId: batch.id,
      registrationNumber: usn,
      firstName: 'Aarav',
      lastName: 'Sharma',
      email: studentEmail,
      admissionDate: '2026-08-01',
      dateOfBirth: '2008-05-15',
      gender: 'MALE',
      bloodGroup: 'B+',
      primaryContactPhone: '9876543210',
      personalEmail: `aarav.${uniqueSuffix}@gmail.com`,
      currentAddress: 'Room 204, Ganga Boys Hostel, Campus',
      permanentAddress: '124 Indiranagar, Bengaluru, Karnataka - 560038',
      admissionStatus: 'ENROLLED',
      initialEnrollment: {
        academicYearId: ay.id,
        semesterId: sem1.id,
        sectionId: section.id,
        rollNumber: `26CS${uniqueSuffix}`
      }
    };

    const admitRes = await fetch(`${BASE_URL}/students`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(admissionPayload)
    });
    const admitBody = await admitRes.json();
    console.log(`Admit Status: ${admitRes.status}`, `USN: ${admitBody.data?.registration_number}`);
    if (admitRes.status !== 201) throw new Error(`Admit Failed: ${JSON.stringify(admitBody)}`);
    const studentId = admitBody.data.id;
    console.log('Student ID:', studentId);
    console.log('Current Section:', admitBody.data.current_section_name);
    console.log('Current Roll No:', admitBody.data.current_roll_number);
    console.log('PASSED: Student admitted and user account provisioned.\n');

    // ------------------------------------------------------------------
    // TEST 2: Duplicate Registration Number / USN Shield
    // ------------------------------------------------------------------
    console.log('TEST 2: Duplicate USN Shield...');
    const dupRes = await fetch(`${BASE_URL}/students`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        ...admissionPayload,
        email: `different.${uniqueSuffix}@institution.edu`
      })
    });
    console.log(`Duplicate USN Status: ${dupRes.status} (Expected: 409)`);
    if (dupRes.status !== 409) throw new Error('Expected 409 Conflict on duplicate USN');
    console.log('PASSED: Duplicate registration number blocked.\n');

    // ------------------------------------------------------------------
    // TEST 3: Student Profile Query & Pagination
    // ------------------------------------------------------------------
    console.log('TEST 3: Student Directory Search & Profile Details...');
    const searchRes = await fetch(`${BASE_URL}/students?search=${usn}`, { headers: authHeaders });
    const searchBody = await searchRes.json();
    console.log(`Search Status: ${searchRes.status}`, `Matches: ${searchBody.data.length}`);
    if (searchRes.status !== 200 || searchBody.data.length === 0) throw new Error('Search failed');

    const getRes = await fetch(`${BASE_URL}/students/${studentId}`, { headers: authHeaders });
    const getBody = await getRes.json();
    console.log(`Get Student Status: ${getRes.status}`, `${getBody.data.first_name} ${getBody.data.last_name}`);
    if (getRes.status !== 200 || getBody.data.registration_number !== usn) throw new Error('Get profile failed');
    console.log('PASSED: Search and detail endpoints verified.\n');

    // ------------------------------------------------------------------
    // TEST 4: Student Biodata Update
    // ------------------------------------------------------------------
    console.log('TEST 4: Student Biodata Update...');
    const updateRes = await fetch(`${BASE_URL}/students/${studentId}`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        bloodGroup: 'O+',
        primaryContactPhone: '9876500000',
        personalEmail: `aarav.updated.${uniqueSuffix}@gmail.com`
      })
    });
    const updateBody = await updateRes.json();
    console.log(`Update Status: ${updateRes.status}`, `Blood Group: ${updateBody.data.blood_group}`);
    if (updateRes.status !== 200 || updateBody.data.blood_group !== 'O+') throw new Error('Update failed');
    console.log('PASSED: Biodata updated successfully.\n');

    // ------------------------------------------------------------------
    // TEST 5: Parent / Guardian Registration & Linkage
    // ------------------------------------------------------------------
    console.log('TEST 5: Parent Profiles & Relationship Linkages...');
    // Father
    const fatherRes = await fetch(`${BASE_URL}/students/${studentId}/parents`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        firstName: 'Rajesh',
        lastName: 'Sharma',
        phoneNumber: '9845011111',
        email: `rajesh.${uniqueSuffix}@example.com`,
        occupation: 'Software Engineer',
        annualIncome: 1800000.00,
        residentialAddress: '124 Indiranagar, Bengaluru, Karnataka - 560038',
        relationshipType: 'FATHER',
        isPrimaryContact: true,
        canAccessPortal: true,
        emergencyPriority: 1
      })
    });
    console.log(`Father Link Status: ${fatherRes.status}`);
    if (fatherRes.status !== 201) throw new Error('Father link failed');

    // Mother
    const motherRes = await fetch(`${BASE_URL}/students/${studentId}/parents`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        firstName: 'Sunita',
        lastName: 'Sharma',
        phoneNumber: '9845022222',
        email: `sunita.${uniqueSuffix}@example.com`,
        occupation: 'Professor',
        annualIncome: 1200000.00,
        residentialAddress: '124 Indiranagar, Bengaluru, Karnataka - 560038',
        relationshipType: 'MOTHER',
        isPrimaryContact: false,
        canAccessPortal: true,
        emergencyPriority: 2
      })
    });
    console.log(`Mother Link Status: ${motherRes.status}`);
    if (motherRes.status !== 201) throw new Error('Mother link failed');

    // Verify parents list
    const parentsRes = await fetch(`${BASE_URL}/students/${studentId}/parents`, { headers: authHeaders });
    const parentsBody = await parentsRes.json();
    console.log(`Total Parents Linked: ${parentsBody.data.length}`);
    if (parentsBody.data.length !== 2) throw new Error('Expected 2 linked parents');
    console.log('PASSED: Parent relationships registered and prioritized.\n');

    // ------------------------------------------------------------------
    // TEST 6: Term Progression & Single Active Term Invariant
    // ------------------------------------------------------------------
    console.log('TEST 6: Term Progression & Single Active Term Invariant...');
    // Create Semester 2 for course if not already present
    let sem2 = sems.find(s => s.semester_number === 2);
    if (!sem2) {
      const createSem2Res = await fetch(`${BASE_URL}/semesters`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          academicYearId: ay.id,
          courseId: course.id,
          semesterNumber: 2,
          type: 'EVEN',
          startDate: '2027-01-10',
          endDate: '2027-05-30',
          status: 'UPCOMING'
        })
      });
      sem2 = (await createSem2Res.json()).data;
    }

    // Enroll into Semester 2
    const enrollSem2Res = await fetch(`${BASE_URL}/students/${studentId}/enrollments`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        academicYearId: ay.id,
        semesterId: sem2.id,
        sectionId: section.id,
        rollNumber: `26CS${uniqueSuffix}`,
        attemptNumber: 1,
        enrollmentStatus: 'ENROLLED',
        remarks: 'Promoted to Semester 2'
      })
    });
    const enrollSem2Body = await enrollSem2Res.json();
    console.log(`Enroll Sem 2 Status: ${enrollSem2Res.status}`, `Current Term: ${enrollSem2Body.data.semester_number}`);
    if (enrollSem2Res.status !== 201) throw new Error('Enroll Sem 2 failed');

    // Verify Term Progression History
    const historyRes = await fetch(`${BASE_URL}/students/${studentId}/enrollments`, { headers: authHeaders });
    const historyBody = await historyRes.json();
    console.log(`Enrollment History Records: ${historyBody.data.length}`);
    if (historyBody.data.length !== 2) throw new Error('Expected 2 enrollment records');

    const activeTerms = historyBody.data.filter(t => t.is_current === 1 || t.is_current === true);
    console.log(`Active (is_current=1) Terms Count: ${activeTerms.length} (Expected: Exactly 1)`);
    if (activeTerms.length !== 1 || activeTerms[0].semester_number !== 2) {
      throw new Error('Single active term invariant violated!');
    }
    console.log('PASSED: Single active term constraint enforced via generated column.\n');

    // ------------------------------------------------------------------
    // TEST 7: Admission Status Lifecycle Transition
    // ------------------------------------------------------------------
    console.log('TEST 7: Admission Status Transition...');
    const statusRes = await fetch(`${BASE_URL}/students/${studentId}/status`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ status: 'PROMOTED' })
    });
    const statusBody = await statusRes.json();
    console.log(`Status Transition: ${statusRes.status}`, statusBody.data.admission_status);
    if (statusRes.status !== 200 || statusBody.data.admission_status !== 'PROMOTED') {
      throw new Error('Status transition failed');
    }
    console.log('PASSED: Student lifecycle transition validated.\n');

    console.log('========================================================');
    console.log('>>> ALL 7 STUDENT DEMOGRAPHIC TESTS PASSED! <<<');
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

runStudentTests();

