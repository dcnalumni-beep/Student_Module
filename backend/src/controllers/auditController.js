/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Audit Trail Controller
 */

const auditService = require('../services/auditService');

async function listAuditLogs(req, res, next) {
  try {
    const { userId, action, entityType, entityId, startDate, endDate, page, limit } = req.query;
    const result = await auditService.listAuditLogs({
      userId: userId ? parseInt(userId, 10) : undefined,
      action,
      entityType,
      entityId: entityId ? parseInt(entityId, 10) : undefined,
      startDate,
      endDate,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 25
    });

    res.json({
      success: true,
      statusCode: 200,
      message: 'System audit logs retrieved.',
      data: result.items,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit
      },
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getDistinctActions(req, res, next) {
  try {
    const result = await auditService.getDistinctActions();
    res.json({
      success: true,
      statusCode: 200,
      message: 'Distinct audit actions retrieved.',
      data: result,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getAuditStats(req, res, next) {
  try {
    const stats = await auditService.getAuditStats();
    res.json({
      success: true,
      statusCode: 200,
      message: 'System audit summary statistics calculated.',
      data: stats,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

module.exports = {
  listAuditLogs,
  getDistinctActions,
  getAuditStats
};

