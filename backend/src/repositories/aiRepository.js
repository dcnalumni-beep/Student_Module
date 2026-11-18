/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * AI Subsystem Repository
 *
 * Direct database access layer for AI chat sessions, messages, study plans,
 * and performance risk insights (`ai_chat_sessions`, `ai_chat_messages`, `ai_study_plans`, `ai_performance_insights`).
 */

const { query } = require('../config/database');

// -----------------------------------------------------------------------------
// 1. PERFORMANCE RISK INSIGHTS
// -----------------------------------------------------------------------------

async function createPerformanceInsight(data) {
  const sql = `
    INSERT INTO ai_performance_insights (
      student_id,
      subject_id,
      risk_level,
      attendance_percentage,
      average_internal_marks,
      recommendation_text
    ) VALUES (?, ?, ?, ?, ?, ?);
  `;
  const params = [
    data.studentId,
    data.subjectId,
    data.riskLevel,
    data.attendancePercentage,
    data.averageInternalMarks,
    data.recommendationText
  ];

  const [result] = await query(sql, params);
  return result.insertId;
}

async function listInsightsByStudent(studentId) {
  const sql = `
    SELECT 
      api.id,
      api.student_id,
      api.subject_id,
      s.code AS subject_code,
      s.name AS subject_name,
      api.risk_level,
      api.attendance_percentage,
      api.average_internal_marks,
      api.recommendation_text,
      api.generated_at
    FROM ai_performance_insights api
    JOIN subjects s ON s.id = api.subject_id
    WHERE api.student_id = ?
    ORDER BY api.generated_at DESC;
  `;
  const [rows] = await query(sql, [studentId]);
  return rows;
}

// -----------------------------------------------------------------------------
// 2. PERSONALIZED EXAM STUDY PLANS
// -----------------------------------------------------------------------------

async function createStudyPlan(data) {
  const sql = `
    INSERT INTO ai_study_plans (
      student_id,
      examination_id,
      title,
      daily_study_hours,
      plan_data,
      status
    ) VALUES (?, ?, ?, ?, ?, ?);
  `;
  const params = [
    data.studentId,
    data.examinationId,
    data.title,
    data.dailyStudyHours,
    JSON.stringify(data.planData),
    data.status || 'ACTIVE'
  ];

  const [result] = await query(sql, params);
  return result.insertId;
}

async function findStudyPlanById(id) {
  const sql = `
    SELECT 
      asp.id,
      asp.student_id,
      asp.examination_id,
      e.name AS examination_name,
      asp.title,
      asp.daily_study_hours,
      asp.plan_data,
      asp.status,
      asp.created_at
    FROM ai_study_plans asp
    JOIN examinations e ON e.id = asp.examination_id
    WHERE asp.id = ?
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  return rows[0] || null;
}

async function listStudyPlansByStudent(studentId) {
  const sql = `
    SELECT 
      asp.id,
      asp.student_id,
      asp.examination_id,
      e.name AS examination_name,
      asp.title,
      asp.daily_study_hours,
      asp.plan_data,
      asp.status,
      asp.created_at
    FROM ai_study_plans asp
    JOIN examinations e ON e.id = asp.examination_id
    WHERE asp.student_id = ?
    ORDER BY asp.created_at DESC;
  `;
  const [rows] = await query(sql, [studentId]);
  return rows;
}

// -----------------------------------------------------------------------------
// 3. AI CHAT SESSIONS & CONVERSATION MESSAGES
// -----------------------------------------------------------------------------

async function createChatSession(studentId, title) {
  const sql = `
    INSERT INTO ai_chat_sessions (student_id, title)
    VALUES (?, ?);
  `;
  const [result] = await query(sql, [studentId, title]);
  return result.insertId;
}

async function findChatSessionById(id) {
  const sql = `
    SELECT id, student_id, title, created_at, updated_at
    FROM ai_chat_sessions
    WHERE id = ?
    LIMIT 1;
  `;
  const [rows] = await query(sql, [id]);
  return rows[0] || null;
}

async function listChatSessionsByStudent(studentId) {
  const sql = `
    SELECT 
      acs.id,
      acs.student_id,
      acs.title,
      acs.created_at,
      acs.updated_at,
      (SELECT COUNT(*) FROM ai_chat_messages WHERE session_id = acs.id) AS message_count
    FROM ai_chat_sessions acs
    WHERE acs.student_id = ?
    ORDER BY acs.updated_at DESC;
  `;
  const [rows] = await query(sql, [studentId]);
  return rows;
}

async function createChatMessage(sessionId, senderType, messageText, tokensUsed = 0) {
  const sql = `
    INSERT INTO ai_chat_messages (session_id, sender_type, message_text, tokens_used)
    VALUES (?, ?, ?, ?);
  `;
  const [result] = await query(sql, [sessionId, senderType, messageText, tokensUsed]);

  // Touch session updated_at
  await query('UPDATE ai_chat_sessions SET updated_at = CURRENT_TIMESTAMP WHERE id = ?;', [sessionId]);

  return result.insertId;
}

async function listMessagesBySession(sessionId) {
  const sql = `
    SELECT id, session_id, sender_type, message_text, tokens_used, created_at
    FROM ai_chat_messages
    WHERE session_id = ?
    ORDER BY created_at ASC, id ASC;
  `;
  const [rows] = await query(sql, [sessionId]);
  return rows;
}

module.exports = {
  createPerformanceInsight,
  listInsightsByStudent,
  createStudyPlan,
  findStudyPlanById,
  listStudyPlansByStudent,
  createChatSession,
  findChatSessionById,
  listChatSessionsByStudent,
  createChatMessage,
  listMessagesBySession
};

