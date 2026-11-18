/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * AI Subsystem Routes
 *
 * RBAC Capabilities:
 * - AI_INSIGHTS_READ
 * - AI_STUDY_PLAN_GENERATE
 * - AI_CHAT_ACCESS
 */

const express = require('express');
const router = express.Router();

const aiController = require('../controllers/aiController');
const { requireAuth, requirePermission } = require('../middleware/auth');
const validate = require('../middleware/validate');

const {
  chatMessageSchema,
  generateStudyPlanSchema
} = require('../validators/aiValidators');

// -----------------------------------------------------------------------------
// 1. PREDICTIVE STUDENT RISK & PERFORMANCE INSIGHTS
// -----------------------------------------------------------------------------

router.get(
  '/risk-analysis/:studentId',
  requireAuth,
  requirePermission('AI_INSIGHTS_READ'),
  aiController.getStudentRiskAnalysis
);

router.get(
  '/insights/student/:studentId',
  requireAuth,
  requirePermission('AI_INSIGHTS_READ'),
  aiController.listStudentInsights
);

// -----------------------------------------------------------------------------
// 2. PERSONALIZED EXAM STUDY PLANNING
// -----------------------------------------------------------------------------

router.post(
  '/study-plan',
  requireAuth,
  requirePermission('AI_STUDY_PLAN_GENERATE'),
  validate(generateStudyPlanSchema),
  aiController.generateStudyPlan
);

router.get(
  '/study-plans/student/:studentId',
  requireAuth,
  requirePermission('AI_STUDY_PLAN_GENERATE'),
  aiController.listStudentStudyPlans
);

// -----------------------------------------------------------------------------
// 3. RAG ACADEMIC ADVISOR & CHAT ASSISTANT
// -----------------------------------------------------------------------------

router.post(
  '/chat',
  requireAuth,
  requirePermission('AI_CHAT_ACCESS'),
  validate(chatMessageSchema),
  aiController.sendChatMessage
);

router.get(
  '/chat/sessions',
  requireAuth,
  requirePermission('AI_CHAT_ACCESS'),
  aiController.listChatSessions
);

router.get(
  '/chat/sessions/:id',
  requireAuth,
  requirePermission('AI_CHAT_ACCESS'),
  aiController.getSessionMessages
);

module.exports = router;

