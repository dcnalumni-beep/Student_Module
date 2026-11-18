/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * System Audit Trail Service
 */

const auditRepository = require('../repositories/auditRepository');

async function listAuditLogs(filter) {
  return await auditRepository.listAuditLogs(filter);
}

async function getDistinctActions() {
  const actions = await auditRepository.getDistinctActions();
  return { actions };
}

async function getAuditStats() {
  return await auditRepository.getAuditStats();
}

module.exports = {
  listAuditLogs,
  getDistinctActions,
  getAuditStats
};

