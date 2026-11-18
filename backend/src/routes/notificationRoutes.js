/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Notification & Live Alert Broadcasting Routes
 *
 * RBAC Capabilities:
 * - NOTIF_READ
 * - NOTIF_BROADCAST_GLOBAL
 * - NOTIF_BROADCAST_DEPT
 */

const express = require('express');
const router = express.Router();

const notificationController = require('../controllers/notificationController');
const { requireAuth, requirePermission } = require('../middleware/auth');
const validate = require('../middleware/validate');

const { broadcastNotificationSchema } = require('../validators/notificationValidators');

// -----------------------------------------------------------------------------
// 1. REAL-TIME STREAMING & COUNTERS (Precedes parameterized routes)
// -----------------------------------------------------------------------------

router.get(
  '/unread-count',
  requireAuth,
  requirePermission('NOTIF_READ'),
  notificationController.getUnreadCount
);

router.get(
  '/stream',
  requireAuth,
  requirePermission('NOTIF_READ'),
  notificationController.streamNotifications
);

router.patch(
  '/mark-all-read',
  requireAuth,
  requirePermission('NOTIF_READ'),
  notificationController.markAllAsRead
);

// -----------------------------------------------------------------------------
// 2. BROADCASTING & NOTIFICATION RETRIEVAL
// -----------------------------------------------------------------------------

router.post(
  '/broadcast',
  requireAuth,
  requirePermission('NOTIF_BROADCAST_DEPT'),
  validate(broadcastNotificationSchema),
  notificationController.broadcastNotification
);

router.get(
  '/',
  requireAuth,
  requirePermission('NOTIF_READ'),
  notificationController.listUserNotifications
);

router.patch(
  '/:id/read',
  requireAuth,
  requirePermission('NOTIF_READ'),
  notificationController.markAsRead
);

module.exports = router;

