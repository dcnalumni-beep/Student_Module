/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Notification Controller
 */

const notificationService = require('../services/notificationService');

async function listUserNotifications(req, res, next) {
  try {
    const { isRead, type, priority, page, limit } = req.query;
    const result = await notificationService.getUserNotifications(req.user.id, {
      isRead: isRead !== undefined ? isRead === 'true' : undefined,
      type,
      priority,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20
    });

    res.json({
      success: true,
      statusCode: 200,
      message: 'Delivered notifications retrieved.',
      data: result.items,
      unreadCount: result.unreadCount,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit
      },
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getUnreadCount(req, res, next) {
  try {
    const result = await notificationService.getUnreadCount(req.user.id);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Unread notification count retrieved.',
      data: result,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function markAsRead(req, res, next) {
  try {
    const notificationId = parseInt(req.params.id, 10);
    const result = await notificationService.markAsRead(notificationId, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Notification marked as read.',
      data: result,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function markAllAsRead(req, res, next) {
  try {
    const result = await notificationService.markAllAsRead(req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: 'All notifications marked as read.',
      data: result,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function broadcastNotification(req, res, next) {
  try {
    const senderRole = req.user.roleCode || req.user.roleName;
    const result = await notificationService.broadcastNotification(
      req.body,
      req.user.id,
      senderRole,
      req.ip
    );

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: `Announcement broadcast successfully to ${result.deliveryStats.totalRecipients} recipient(s).`,
      data: result,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function streamNotifications(req, res, next) {
  try {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive'
    });

    res.write(`data: ${JSON.stringify({ event: 'CONNECTED', userId: req.user.id, timestamp: new Date() })}\n\n`);

    notificationService.addSseClient(req.user.id, res);

    req.on('close', () => {
      notificationService.removeSseClient(req.user.id, res);
    });
  } catch (err) { next(err); }
}

module.exports = {
  listUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  broadcastNotification,
  streamNotifications
};

