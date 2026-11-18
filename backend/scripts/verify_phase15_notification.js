/**
 * Phase 15 Verification Test Suite: Notification & System Audit Trail Subsystem
 */

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const { pool } = require('../src/config/database');
const app = require('../src/app');

const TEST_PORT = 6004;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}/api/v1`;

async function runNotificationTests() {
  console.log('========================================================');
  console.log('PHASE 15: NOTIFICATION & AUDIT TRAIL VERIFICATION');
  console.log('========================================================\n');

  const server = app.listen(TEST_PORT);

  try {
    // ------------------------------------------------------------------
    // 0. AUTHENTICATION HANDSHAKE
    // ------------------------------------------------------------------
    console.log('0. Authenticating as Administrator and Student...');
    const adminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@institution.edu',
        password: 'Admin@2026NewPass!'
      })
    });
    const adminLoginBody = await adminLoginRes.json();
    if (adminLoginRes.status !== 200 || !adminLoginBody.data.accessToken) {
      throw new Error(`Admin auth failed: ${JSON.stringify(adminLoginBody)}`);
    }
    const adminToken = adminLoginBody.data.accessToken;
    const adminHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    };

    // Load prerequisites (Department, Section, Students)
    const deptsRes = await fetch(`${BASE_URL}/departments`, { headers: adminHeaders });
    const department = (await deptsRes.json()).data[0];

    const secsRes = await fetch(`${BASE_URL}/sections`, { headers: adminHeaders });
    const section = (await secsRes.json()).data[0];

    const studsRes = await fetch(`${BASE_URL}/students`, { headers: adminHeaders });
    const students = (await studsRes.json()).data;
    const student1 = students[0];

    console.log('✓ Administrator authenticated.');
    console.log(`  - Target Department: [${department.code}] "${department.name}" (ID: ${department.id})`);
    console.log(`  - Target Section:    [${section.name}] (ID: ${section.id})`);
    console.log(`  - Target Student:    [${student1.registration_number}] (User ID: ${student1.user_id}, Email: ${student1.institutional_email})\n`);

    // Clean previous notification artifacts for a fresh test run
    await pool.query('DELETE FROM notification_recipients');
    await pool.query('DELETE FROM notifications');

    // ------------------------------------------------------------------
    // TEST 1: Global Institution-Wide Notification Broadcast
    // ------------------------------------------------------------------
    console.log('TEST 1: Global Notification Broadcast (POST /notifications/broadcast - GLOBAL)...');
    const globalNotifRes = await fetch(`${BASE_URL}/notifications/broadcast`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        title: 'Institutional Inclement Weather Alert',
        message: 'Campus closed on Friday due to heavy monsoon cyclone warning. Remote classes will proceed as per timetable.',
        type: 'GENERAL_ANNOUNCEMENT',
        priority: 'URGENT',
        scope: 'GLOBAL'
      })
    });
    const globalBody = await globalNotifRes.json();
    if (globalNotifRes.status !== 201 || !globalBody.data.notification.id) {
      throw new Error(`Failed to broadcast global notification: ${JSON.stringify(globalBody)}`);
    }
    console.log(`✓ Global Alert Broadcast: ID ${globalBody.data.notification.id}`);
    console.log(`  Title: "${globalBody.data.notification.title}"`);
    console.log(`  Priority: [${globalBody.data.notification.priority}] | Delivered to: ${globalBody.data.deliveryStats.totalRecipients} user(s)\n`);

    if (globalBody.data.deliveryStats.totalRecipients <= 0) {
      throw new Error('Expected positive recipient count for global broadcast');
    }

    // ------------------------------------------------------------------
    // TEST 2: Role-Targeted Notification Broadcast
    // ------------------------------------------------------------------
    console.log('TEST 2: Role-Targeted Broadcast (POST /notifications/broadcast - ROLE: STUDENT)...');
    const roleNotifRes = await fetch(`${BASE_URL}/notifications/broadcast`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        title: 'Semester End Examination Hall Tickets Issued',
        message: 'Hall tickets for Term 1 examinations are now available for download from the examination portal.',
        type: 'EXAM_NOTICE',
        priority: 'NORMAL',
        scope: 'ROLE',
        targetRoleCode: 'STUDENT'
      })
    });
    const roleBody = await roleNotifRes.json();
    if (roleNotifRes.status !== 201) {
      throw new Error(`Failed to broadcast role notification: ${JSON.stringify(roleBody)}`);
    }
    console.log(`✓ Role-Targeted Alert Broadcast: ID ${roleBody.data.notification.id}`);
    console.log(`  Delivered to: ${roleBody.data.deliveryStats.totalRecipients} student(s)\n`);

    // ------------------------------------------------------------------
    // TEST 3: Department-Targeted Notification Broadcast
    // ------------------------------------------------------------------
    console.log('TEST 3: Department-Targeted Broadcast (POST /notifications/broadcast - DEPT)...');
    const deptNotifRes = await fetch(`${BASE_URL}/notifications/broadcast`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        title: `${department.name} Technical Symposium 2026`,
        message: 'Call for student and faculty research papers is open until the end of this month.',
        type: 'ACADEMIC_ALERT',
        priority: 'NORMAL',
        scope: 'DEPARTMENT',
        targetDepartmentId: department.id
      })
    });
    const deptBody = await deptNotifRes.json();
    if (deptNotifRes.status !== 201) {
      throw new Error(`Failed to broadcast department notification: ${JSON.stringify(deptBody)}`);
    }
    console.log(`✓ Department Alert Broadcast: ID ${deptBody.data.notification.id}`);
    console.log(`  Delivered to: ${deptBody.data.deliveryStats.totalRecipients} department member(s)\n`);

    // ------------------------------------------------------------------
    // TEST 4: Section-Targeted Notification Broadcast
    // ------------------------------------------------------------------
    console.log('TEST 4: Section-Targeted Broadcast (POST /notifications/broadcast - SECTION)...');
    const sectionNotifRes = await fetch(`${BASE_URL}/notifications/broadcast`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        title: `Section ${section.name} Lab Session Rescheduled`,
        message: 'Operating systems lab has been rescheduled from Period 3 to Period 5.',
        type: 'ACADEMIC_ALERT',
        priority: 'NORMAL',
        scope: 'SECTION',
        targetSectionId: section.id
      })
    });
    const sectionBody = await sectionNotifRes.json();
    if (sectionNotifRes.status !== 201) {
      throw new Error(`Failed to broadcast section notification: ${JSON.stringify(sectionBody)}`);
    }
    console.log(`✓ Section Alert Broadcast: ID ${sectionBody.data.notification.id}`);
    console.log(`  Delivered to: ${sectionBody.data.deliveryStats.totalRecipients} section student(s)\n`);

    // ------------------------------------------------------------------
    // TEST 5: User In-App Notification Drawer Retrieval
    // ------------------------------------------------------------------
    console.log('TEST 5: User Notification Drawer (GET /notifications)...');
    // We will query using Admin headers, but let's see admin's delivered notifications
    const adminDrawerRes = await fetch(`${BASE_URL}/notifications`, { headers: adminHeaders });
    const adminDrawer = await adminDrawerRes.json();
    if (adminDrawerRes.status !== 200 || !adminDrawer.data) {
      throw new Error(`Failed to retrieve notification drawer: ${JSON.stringify(adminDrawer)}`);
    }
    console.log(`✓ In-App Drawer Retrieved: Total: ${adminDrawer.pagination.total} notification(s), Unread: ${adminDrawer.unreadCount}`);
    const firstNotif = adminDrawer.data[0];
    console.log(`  Latest Item: "${firstNotif.title}" (Read: ${firstNotif.is_read})\n`);

    // ------------------------------------------------------------------
    // TEST 6: Fast Unread Count Badge Probe
    // ------------------------------------------------------------------
    console.log('TEST 6: Fast Unread Count Badge Probe (GET /notifications/unread-count)...');
    const unreadCountRes = await fetch(`${BASE_URL}/notifications/unread-count`, { headers: adminHeaders });
    const unreadCountBody = await unreadCountRes.json();
    if (unreadCountRes.status !== 200 || unreadCountBody.data.unreadCount === undefined) {
      throw new Error(`Failed to probe unread count: ${JSON.stringify(unreadCountBody)}`);
    }
    console.log(`✓ Unread Badge Counter: ${unreadCountBody.data.unreadCount} unread message(s)\n`);
    const initialUnread = unreadCountBody.data.unreadCount;

    // ------------------------------------------------------------------
    // TEST 7: Individual Read Receipt Acknowledgment
    // ------------------------------------------------------------------
    console.log('TEST 7: Individual Read Receipt Acknowledgment (PATCH /notifications/:id/read)...');
    const markReadRes = await fetch(`${BASE_URL}/notifications/${firstNotif.notification_id}/read`, {
      method: 'PATCH',
      headers: adminHeaders
    });
    const markReadBody = await markReadRes.json();
    if (markReadRes.status !== 200 || !markReadBody.data.markedRead) {
      throw new Error(`Failed to mark notification as read: ${JSON.stringify(markReadBody)}`);
    }
    console.log(`✓ Notification [${firstNotif.notification_id}] marked as read.`);

    const postMarkCountRes = await fetch(`${BASE_URL}/notifications/unread-count`, { headers: adminHeaders });
    const postMarkCount = (await postMarkCountRes.json()).data.unreadCount;
    console.log(`  Unread count decremented: ${initialUnread} -> ${postMarkCount}\n`);

    if (postMarkCount !== initialUnread - 1) {
      throw new Error(`Expected unread count to decrement by 1, got ${postMarkCount}`);
    }

    // ------------------------------------------------------------------
    // TEST 8: Mark All Notifications Read
    // ------------------------------------------------------------------
    console.log('TEST 8: Mark All Notifications Read (PATCH /notifications/mark-all-read)...');
    const markAllRes = await fetch(`${BASE_URL}/notifications/mark-all-read`, {
      method: 'PATCH',
      headers: adminHeaders
    });
    const markAllBody = await markAllRes.json();
    if (markAllRes.status !== 200) {
      throw new Error(`Failed to mark all as read: ${JSON.stringify(markAllBody)}`);
    }
    console.log(`✓ Marked all notifications as read: ${markAllBody.data.markedCount} updated.`);

    const finalCountRes = await fetch(`${BASE_URL}/notifications/unread-count`, { headers: adminHeaders });
    const finalCount = (await finalCountRes.json()).data.unreadCount;
    console.log(`✓ Unread count verified: ${finalCount} unread message(s)\n`);
    if (finalCount !== 0) {
      throw new Error(`Expected unread count to be 0, got ${finalCount}`);
    }

    // ------------------------------------------------------------------
    // TEST 9: System Audit Trail Query & Filter Engine
    // ------------------------------------------------------------------
    console.log('TEST 9: System Audit Trail Query (GET /audit-logs)...');
    const auditRes = await fetch(`${BASE_URL}/audit-logs?action=NOTIF_BROADCAST`, { headers: adminHeaders });
    const auditBody = await auditRes.json();
    if (auditRes.status !== 200 || !auditBody.data) {
      throw new Error(`Failed to query audit logs: ${JSON.stringify(auditBody)}`);
    }
    console.log(`✓ Audit Logs Query: Found ${auditBody.pagination.total} audit entry/entries for NOTIF_BROADCAST.`);
    const sampleLog = auditBody.data[0];
    console.log(`  Latest Entry: [${sampleLog.action}] by ${sampleLog.first_name} ${sampleLog.last_name} (${sampleLog.user_email})`);
    console.log(`  IP Address: ${sampleLog.ip_address} | Timestamp: ${sampleLog.created_at}\n`);

    // ------------------------------------------------------------------
    // TEST 10: Audit Statistics & Distinct Action Taxonomy
    // ------------------------------------------------------------------
    console.log('TEST 10: Audit Statistics & Action Taxonomy (GET /audit-logs/stats, /actions)...');
    // Stats
    const statsRes = await fetch(`${BASE_URL}/audit-logs/stats`, { headers: adminHeaders });
    const statsBody = await statsRes.json();
    const stats = statsBody.data;
    console.log(`✓ Audit Summary Statistics:`);
    console.log(`  - Total Audit Events:   ${stats.total_logs}`);
    console.log(`  - Distinct System Actors: ${stats.distinct_actors}`);
    console.log(`  - Distinct Actions:     ${stats.distinct_actions}`);
    console.log(`  - Events in Last 24h:   ${stats.logs_last_24h}`);

    // Actions taxonomy
    const actionsRes = await fetch(`${BASE_URL}/audit-logs/actions`, { headers: adminHeaders });
    const actionsBody = await actionsRes.json();
    const actions = actionsBody.data.actions;
    console.log(`✓ System Audit Action Taxonomy: Found ${actions.length} distinct system action types.`);
    console.log(`  Sample Actions: ${actions.slice(0, 5).join(', ')}...\n`);

    if (actions.length < 5) {
      throw new Error(`Expected at least 5 distinct audit actions, found: ${actions.length}`);
    }

    console.log('========================================================');
    console.log('ALL PHASE 15 VERIFICATION TESTS PASSED SUCCESSFULLY (10/10)!');
    console.log('========================================================\n');

  } catch (error) {
    console.error('\n❌ PHASE 15 VERIFICATION FAILED:');
    console.error(error);
    process.exitCode = 1;
  } finally {
    server.close();
  }
}

runNotificationTests().then(() => {
  pool.end();
});

