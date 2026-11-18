/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Notification & Live Alert Broadcasting Service
 *
 * Implements targeted multi-tier broadcasting, dynamic recipient resolution,
 * unread badges, and Server-Sent Events (SSE) live push channels.
 */

const notificationRepository = require('../repositories/notificationRepository');
const auditRepository = require('../repositories/auditRepository');
const { withTransaction } = require('../config/database');
const { BadRequestError, NotFoundError, ForbiddenError } = require('../utils/errors');
const logger = require('../config/logger');

// -----------------------------------------------------------------------------
// SERVER-SENT EVENTS (SSE) ACTIVE CONNECTION MANAGER
// -----------------------------------------------------------------------------

// Map of userId -> Set of active Express Response objects
const sseClients = new Map();

function addSseClient(userId, res) {
  const uid = parseInt(userId, 10);
  if (!sseClients.has(uid)) {
    sseClients.set(uid, new Set());
  }
  sseClients.get(uid).add(res);
}

function removeSseClient(userId, res) {
  const uid = parseInt(userId, 10);
  if (sseClients.has(uid)) {
    const userSet = sseClients.get(uid);
    userSet.delete(res);
    if (userSet.size === 0) {
      sseClients.delete(uid);
    }
  }
}

function dispatchSseNotification(recipientUserIds, notification) {
  const payload = `data: ${JSON.stringify({ event: 'NOTIFICATION_RECEIVED', notification })}\n\n`;
  for (const userId of recipientUserIds) {
    const uid = parseInt(userId, 10);
    const clientSet = sseClients.get(uid);
    if (clientSet) {
      for (const res of clientSet) {
        try {
          res.write(payload);
        } catch (err) {
          logger.warn(`Failed to push SSE to client user ${uid}:`, err);
        }
      }
    }
  }
}

// -----------------------------------------------------------------------------
// BROADCASTING & RECIPIENT DELIVERY ENGINE
// -----------------------------------------------------------------------------

async function broadcastNotification(data, senderUserId, senderRole, ipAddress = '127.0.0.1') {
  // Permission scope validation
  if (data.scope === 'GLOBAL' && senderRole !== 'SUPER_ADMIN' && senderRole !== 'PRINCIPAL') {
    throw new ForbiddenError('Only Super Administrators and Principals can broadcast global institution-wide alerts.');
  }

  // Resolve target audience
  const recipientUserIds = await notificationRepository.resolveRecipientUserIds({
    scope: data.scope,
    targetRoleCode: data.targetRoleCode,
    targetDepartmentId: data.targetDepartmentId,
    targetSectionId: data.targetSectionId,
    userIds: data.userIds
  });

  if (recipientUserIds.length === 0) {
    throw new BadRequestError('No active recipients found matching the specified broadcast criteria.');
  }

  return await withTransaction(async (connection) => {
    const notificationId = await notificationRepository.createNotification(
      {
        senderUserId,
        title: data.title,
        message: data.message,
        type: data.type,
        priority: data.priority
      },
      connection
    );

    const insertedCount = await notificationRepository.createRecipients(
      notificationId,
      recipientUserIds,
      connection
    );

    await auditRepository.recordAudit({
      userId: senderUserId,
      action: 'NOTIF_BROADCAST',
      entityType: 'NOTIFICATION',
      entityId: notificationId,
      ipAddress,
      details: {
        title: data.title,
        type: data.type,
        priority: data.priority,
        scope: data.scope,
        recipientCount: insertedCount
      }
    });

    const created = await notificationRepository.findNotificationById(notificationId, connection);

    // Push live notification to active SSE channels
    dispatchSseNotification(recipientUserIds, created);

    return {
      notification: created,
      deliveryStats: {
        totalRecipients: insertedCount,
        scope: data.scope
      }
    };
  });
}

async function getUserNotifications(userId, filter) {
  return await notificationRepository.listUserNotifications(userId, filter);
}

async function getUnreadCount(userId) {
  const count = await notificationRepository.countUnreadByUser(userId);
  return { unreadCount: count };
}

async function markAsRead(notificationId, userId, ipAddress = '127.0.0.1') {
  const updated = await notificationRepository.markAsRead(notificationId, userId);
  return {
    markedRead: updated,
    notificationId: parseInt(notificationId, 10)
  };
}

async function markAllAsRead(userId, ipAddress = '127.0.0.1') {
  const count = await notificationRepository.markAllAsRead(userId);
  return {
    markedCount: count
  };
}

module.exports = {
  addSseClient,
  removeSseClient,
  broadcastNotification,
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead
};
