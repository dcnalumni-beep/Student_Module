/**
 * Phase 4 Verification Test Suite: Authentication, Lockout & RBAC
 */

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const { pool, query } = require('../src/config/database');
const app = require('../src/app');

const TEST_PORT = 5998;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}/api/v1/auth`;

async function runAuthTests() {
  console.log('========================================================');
  console.log('PHASE 4: AUTHENTICATION, LOCKOUT & RBAC VERIFICATION');
  console.log('========================================================\n');

  const server = app.listen(TEST_PORT);

  try {
    // ------------------------------------------------------------------
    // TEST 1: Bootstrap Setup with Invalid Key
    // ------------------------------------------------------------------
    console.log('TEST 1: Bootstrap Setup with Invalid Key...');
    const res1 = await fetch(`${BASE_URL}/bootstrap-setup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@institution.edu',
        bootstrapKey: 'WRONG_KEY',
        newPassword: 'Admin@2026Strong!',
        confirmPassword: 'Admin@2026Strong!'
      })
    });
    console.log(`Status: ${res1.status} (Expected: 401)`);
    if (res1.status !== 401) throw new Error('Test 1 failed: Expected 401 Unauthorized');
    console.log('PASSED: Invalid bootstrap key rejected.\n');

    // ------------------------------------------------------------------
    // TEST 2: Bootstrap Setup with Valid Key
    // ------------------------------------------------------------------
    console.log('TEST 2: Initial Bootstrap Administrator Setup...');
    const res2 = await fetch(`${BASE_URL}/bootstrap-setup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@institution.edu',
        bootstrapKey: 'INSTITUTION_BOOTSTRAP_2026_INITIAL_KEY',
        newPassword: 'Admin@2026Strong!',
        confirmPassword: 'Admin@2026Strong!'
      })
    });
    const body2 = await res2.json();
    console.log(`Status: ${res2.status}`, body2.message);
    if (res2.status !== 200) throw new Error(`Test 2 failed: ${JSON.stringify(body2)}`);
    console.log('PASSED: Administrator account initialized and activated.\n');

    // ------------------------------------------------------------------
    // TEST 3: Login with Incorrect Password
    // ------------------------------------------------------------------
    console.log('TEST 3: Login with Incorrect Password...');
    const res3 = await fetch(`${BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@institution.edu',
        password: 'WrongPassword123!'
      })
    });
    console.log(`Status: ${res3.status} (Expected: 401)`);
    if (res3.status !== 401) throw new Error('Test 3 failed: Expected 401');
    console.log('PASSED: Invalid password rejected.\n');

    // ------------------------------------------------------------------
    // TEST 4: Account Lockout after 5 Failed Attempts
    // ------------------------------------------------------------------
    console.log('TEST 4: Brute-Force Shield & Account Lockout...');
    for (let i = 2; i <= 5; i++) {
      const resLock = await fetch(`${BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'admin@institution.edu',
          password: 'WrongPassword123!'
        })
      });
      console.log(`Failed Attempt ${i} Status: ${resLock.status}`);
      if (i === 5) {
        const bodyLock = await resLock.json();
        console.log('5th Attempt Response:', bodyLock.error.message);
        if (resLock.status !== 403) throw new Error('Test 4 failed: Expected 403 Forbidden on 5th attempt');
      }
    }

    // Try a 6th attempt to verify lockout holds
    const res6 = await fetch(`${BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@institution.edu',
        password: 'Admin@2026Strong!' // even with correct password, must be locked!
      })
    });
    const body6 = await res6.json();
    console.log(`Attempt while locked Status: ${res6.status} (Expected: 403)`);
    console.log('Lockout Message:', body6.error.message);
    if (res6.status !== 403) throw new Error('Test 4 failed: Lockout did not block login with valid password');
    console.log('PASSED: Account locked successfully for 15 minutes.\n');

    // Unlock account in DB for subsequent tests
    await query(`UPDATE users SET failed_login_attempts = 0, locked_until = NULL WHERE email = 'admin@institution.edu'`);

    // ------------------------------------------------------------------
    // TEST 5: Successful Login & Token Acquisition
    // ------------------------------------------------------------------
    console.log('TEST 5: Valid Login & Token Acquisition...');
    const res5 = await fetch(`${BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@institution.edu',
        password: 'Admin@2026Strong!'
      })
    });
    const body5 = await res5.json();
    console.log(`Status: ${res5.status}`);
    if (res5.status !== 200 || !body5.data.accessToken) {
      throw new Error(`Test 5 failed: ${JSON.stringify(body5)}`);
    }

    const accessToken = body5.data.accessToken;
    const cookieHeader = res5.headers.get('set-cookie');
    console.log('Received Access Token (Bearer):', accessToken.substring(0, 30) + '...');
    console.log('Set-Cookie Header:', cookieHeader ? cookieHeader.substring(0, 50) + '...' : 'None');
    console.log('Permissions Count:', body5.data.user.permissions.length);
    if (body5.data.user.permissions.length !== 63) {
      throw new Error(`Expected 63 permissions for SUPER_ADMIN, got ${body5.data.user.permissions.length}`);
    }
    console.log('PASSED: Valid login issued JWT and 63 permissions.\n');

    // Extract refresh token from cookie
    let refreshToken = null;
    if (cookieHeader) {
      const match = cookieHeader.match(/refresh_token=([^;]+)/);
      if (match) refreshToken = match[1];
    }

    // ------------------------------------------------------------------
    // TEST 6: Protected Route GET /api/v1/auth/me
    // ------------------------------------------------------------------
    console.log('TEST 6: Protected Handshake GET /api/v1/auth/me...');
    // A. Without Token
    const resNoAuth = await fetch(`${BASE_URL}/me`);
    console.log(`Without Token Status: ${resNoAuth.status} (Expected: 401)`);
    if (resNoAuth.status !== 401) throw new Error('Test 6A failed: Expected 401');

    // B. With Valid Token
    const resMe = await fetch(`${BASE_URL}/me`, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    const bodyMe = await resMe.json();
    console.log(`With Token Status: ${resMe.status}`);
    console.log('Authenticated User:', bodyMe.data.email, `(${bodyMe.data.roleName})`);
    if (resMe.status !== 200 || bodyMe.data.email !== 'admin@institution.edu') {
      throw new Error('Test 6B failed: Incorrect profile returned');
    }
    console.log('PASSED: Protected endpoint handshake verified.\n');

    // ------------------------------------------------------------------
    // TEST 7: Refresh Token Rotation
    // ------------------------------------------------------------------
    console.log('TEST 7: Token Refresh & Session Rotation...');
    const resRefresh = await fetch(`${BASE_URL}/refresh-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `refresh_token=${refreshToken}`
      },
      body: JSON.stringify({ refreshToken })
    });
    const bodyRefresh = await resRefresh.json();
    console.log(`Status: ${resRefresh.status}`);
    if (resRefresh.status !== 200 || !bodyRefresh.data.accessToken) {
      throw new Error(`Test 7 failed: ${JSON.stringify(bodyRefresh)}`);
    }
    const newAccessToken = bodyRefresh.data.accessToken;
    console.log('New Access Token Issued:', newAccessToken.substring(0, 30) + '...');
    console.log('PASSED: Token rotation and session re-issue successful.\n');

    // ------------------------------------------------------------------
    // TEST 8: Password Change
    // ------------------------------------------------------------------
    console.log('TEST 8: Authenticated Password Change...');
    const resChange = await fetch(`${BASE_URL}/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${newAccessToken}`
      },
      body: JSON.stringify({
        currentPassword: 'Admin@2026Strong!',
        newPassword: 'Admin@2026NewPass!',
        confirmPassword: 'Admin@2026NewPass!'
      })
    });
    const bodyChange = await resChange.json();
    console.log(`Status: ${resChange.status}`, bodyChange.message);
    if (resChange.status !== 200) throw new Error(`Test 8 failed: ${JSON.stringify(bodyChange)}`);

    // Verify old password no longer works
    const resOldCheck = await fetch(`${BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@institution.edu',
        password: 'Admin@2026Strong!'
      })
    });
    console.log(`Login with old password Status: ${resOldCheck.status} (Expected: 401)`);
    if (resOldCheck.status !== 401) throw new Error('Old password should be rejected!');

    // Verify new password works
    const resNewCheck = await fetch(`${BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@institution.edu',
        password: 'Admin@2026NewPass!'
      })
    });
    console.log(`Login with new password Status: ${resNewCheck.status} (Expected: 200)`);
    if (resNewCheck.status !== 200) throw new Error('New password should be accepted!');
    console.log('PASSED: Password change and old password invalidation verified.\n');

    // ------------------------------------------------------------------
    // TEST 9: Logout & Session Invalidation
    // ------------------------------------------------------------------
    console.log('TEST 9: Logout & Session Invalidation...');
    const resLogout = await fetch(`${BASE_URL}/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `refresh_token=${refreshToken}`
      },
      body: JSON.stringify({ refreshToken })
    });
    console.log(`Logout Status: ${resLogout.status}`);
    if (resLogout.status !== 200) throw new Error('Test 9 failed');

    // Verify refresh token can no longer be used
    const resAfterLogout = await fetch(`${BASE_URL}/refresh-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    });
    console.log(`Refresh after Logout Status: ${resAfterLogout.status} (Expected: 401)`);
    if (resAfterLogout.status !== 401) throw new Error('Revoked session should be rejected!');
    console.log('PASSED: Session revoked and cannot be refreshed.\n');

    // ------------------------------------------------------------------
    // TEST 10: Audit Log Verification
    // ------------------------------------------------------------------
    console.log('TEST 10: Audit Log Entries Inspection...');
    const [auditRows] = await query(
      `SELECT action, entity_type, ip_address, created_at FROM audit_logs ORDER BY id DESC LIMIT 5`
    );
    console.log('Recent Security Audit Logs:');
    auditRows.forEach(row => {
      console.log(` - [${row.created_at}] Action: ${row.action} | Entity: ${row.entity_type} | IP: ${row.ip_address}`);
    });
    if (auditRows.length === 0) throw new Error('Expected audit log entries');
    console.log('PASSED: Audit logging verified.\n');

    console.log('========================================================');
    console.log('>>> ALL 10 AUTHENTICATION & SECURITY TESTS PASSED! <<<');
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

runAuthTests();

