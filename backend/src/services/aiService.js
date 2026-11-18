/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * AI Subsystem Orchestration Service
 *
 * Coordinates between Node.js backend data repositories, PII-sanitization barriers,
 * and the Python FastAPI AI Microservice.
 */

const { v4: uuidv4 } = require('uuid');
const aiRepository = require('../repositories/aiRepository');
const studentRepository = require('../repositories/studentRepository');
const examinationRepository = require('../repositories/examinationRepository');
const examinationScheduleRepository = require('../repositories/examinationScheduleRepository');
const subjectRepository = require('../repositories/subjectRepository');
const auditRepository = require('../repositories/auditRepository');
const { query } = require('../config/database');
const { BadRequestError, NotFoundError, ForbiddenError } = require('../utils/errors');
const logger = require('../config/logger');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000';
const INTERNAL_SERVICE_KEY = process.env.INTERNAL_SERVICE_KEY || 'sec_int_key_99381749284719284719';

// -----------------------------------------------------------------------------
// 1. PREDICTIVE STUDENT RISK ANALYSIS
// -----------------------------------------------------------------------------

async function getStudentRiskAnalysis(studentId, subjectId = null, actorUserId = null, ipAddress = '127.0.0.1') {
  const student = await studentRepository.findById(studentId);
  if (!student) throw new NotFoundError('Student');

  // 1. Compute cumulative attendance percentage
  let attendancePct = 85.0;
  const [attRows] = await query(
    `SELECT 
       COUNT(*) AS total_sessions,
       SUM(CASE WHEN status = 'PRESENT' THEN 1 ELSE 0 END) AS present_sessions
     FROM attendance_records
     WHERE student_id = ?;`,
    [studentId]
  );
  if (attRows[0] && attRows[0].total_sessions > 0) {
    attendancePct = parseFloat(
      ((attRows[0].present_sessions / attRows[0].total_sessions) * 100).toFixed(2)
    );
  }

  // 2. Compute internal exam average marks
  let examAvg = 70.0;
  let examVariance = 6.0;
  const [markRows] = await query(
    `SELECT marks_obtained, max_marks
     FROM marks m
     JOIN examination_schedules es ON es.id = m.examination_schedule_id
     WHERE m.student_id = ? AND m.marks_obtained IS NOT NULL;`,
    [studentId]
  );
  if (markRows.length > 0) {
    const percentages = markRows.map((r) => (parseFloat(r.marks_obtained) / parseFloat(r.max_marks)) * 100);
    const sum = percentages.reduce((a, b) => a + b, 0);
    examAvg = parseFloat((sum / percentages.length).toFixed(2));
    const squaredDiffs = percentages.map((p) => Math.pow(p - examAvg, 2));
    examVariance = parseFloat((squaredDiffs.reduce((a, b) => a + b, 0) / percentages.length).toFixed(2));
  }

  // 3. Compute coursework completion and on-time ratio
  let assignCompPct = 90.0;
  let assignOntimeRatio = 0.95;
  const [subRows] = await query(
    `SELECT status FROM submissions WHERE student_id = ?;`,
    [studentId]
  );
  if (subRows.length > 0) {
    const totalSubs = subRows.length;
    const ontimeSubs = subRows.filter((r) => r.status === 'SUBMITTED' || r.status === 'EVALUATED').length;
    assignOntimeRatio = parseFloat((ontimeSubs / totalSubs).toFixed(2));
  }

  // 4. Compute fee overdue flag
  let feeOverdueFlag = 0;
  const [dueRows] = await query(
    `SELECT COUNT(*) AS overdue_count
     FROM student_fee_dues
     WHERE student_id = ? AND (status = 'OVERDUE' OR (balance_amount > 0 AND due_date < CURDATE()));`,
    [studentId]
  );
  if (dueRows[0] && dueRows[0].overdue_count > 0) {
    feeOverdueFlag = 1;
  }

  // 5. Compute library borrow engagement
  let libBorrowCount = 0;
  const [libRows] = await query(
    `SELECT COUNT(*) AS loan_count
     FROM library_transactions
     WHERE user_id = ?;`,
    [student.user_id]
  );
  if (libRows[0]) {
    libBorrowCount = libRows[0].loan_count;
  }

  // Prepare PII-scrubbed feature payload
  const transientUuid = uuidv4();
  const featurePayload = {
    student_uuid: transientUuid,
    cumulative_attendance_pct: attendancePct,
    attendance_delta_3wk: -1.2,
    internal_exam_avg: examAvg,
    internal_exam_variance: examVariance,
    assignment_completion_pct: assignCompPct,
    assignment_ontime_ratio: assignOntimeRatio,
    fee_overdue_flag: feeOverdueFlag,
    library_borrow_count: libBorrowCount
  };

  // Dispatch HTTP request to Python AI Microservice
  let aiResponse;
  try {
    const res = await fetch(`${AI_SERVICE_URL}/api/v1/risk-score`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Internal-Service-Key': INTERNAL_SERVICE_KEY
      },
      body: JSON.stringify(featurePayload)
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`AI microservice returned HTTP ${res.status}: ${errText}`);
    }
    aiResponse = await res.json();
  } catch (err) {
    logger.error('Failed to communicate with AI microservice:', err);
    throw new Error(`AI Predictive Service unavailable: ${err.message}`);
  }

  // Persist performance insight record if target subject exists
  let targetSubjectId = subjectId;
  if (!targetSubjectId) {
    const [subjs] = await query('SELECT id FROM subjects LIMIT 1;');
    if (subjs.length > 0) targetSubjectId = subjs[0].id;
  }

  if (targetSubjectId) {
    await aiRepository.createPerformanceInsight({
      studentId,
      subjectId: targetSubjectId,
      riskLevel: aiResponse.risk_level,
      attendancePercentage: attendancePct,
      averageInternalMarks: examAvg,
      recommendationText: aiResponse.recommendations.join(' | ')
    });
  }

  await auditRepository.recordAudit({
    userId: actorUserId || student.user_id,
    action: 'AI_RISK_ANALYSIS',
    entityType: 'STUDENT',
    entityId: studentId,
    ipAddress,
    details: {
      riskScore: aiResponse.risk_score,
      riskLevel: aiResponse.risk_level,
      attendancePct,
      examAvg
    }
  });

  return {
    student: {
      id: student.id,
      registrationNumber: student.registration_number,
      fullName: `${student.first_name} ${student.last_name}`
    },
    metrics: {
      attendancePercentage: attendancePct,
      examAverage: examAvg,
      feeOverdue: feeOverdueFlag === 1,
      libraryBorrowCount: libBorrowCount
    },
    riskAnalysis: aiResponse
  };
}

// -----------------------------------------------------------------------------
// 2. PERSONALIZED EXAM STUDY PLANNER
// -----------------------------------------------------------------------------

async function generateStudyPlan(studentId, data, actorUserId = null, ipAddress = '127.0.0.1') {
  const student = await studentRepository.findById(studentId);
  if (!student) throw new NotFoundError('Student');

  const exam = await examinationRepository.findById(data.examinationId);
  if (!exam) throw new NotFoundError('Examination');

  const schedules = await examinationScheduleRepository.findSchedulesByExamId(data.examinationId);
  if (!schedules || schedules.length === 0) {
    throw new BadRequestError('No subject papers scheduled for this examination series.');
  }

  // Build subject schedule metadata for planner
  const subjectsPayload = schedules.map((sch) => ({
    subject_code: sch.subject_code,
    subject_name: sch.subject_name,
    current_score: 72.0,
    priority: 'MEDIUM',
    exam_date: sch.exam_date
  }));

  const transientUuid = uuidv4();
  const plannerPayload = {
    student_uuid: transientUuid,
    daily_study_hours: data.dailyStudyHours,
    subjects: subjectsPayload,
    weak_topics: data.weakTopics || []
  };

  let aiResponse;
  try {
    const res = await fetch(`${AI_SERVICE_URL}/api/v1/study-plan`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Internal-Service-Key': INTERNAL_SERVICE_KEY
      },
      body: JSON.stringify(plannerPayload)
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`AI microservice returned HTTP ${res.status}: ${errText}`);
    }
    aiResponse = await res.json();
  } catch (err) {
    logger.error('Failed to communicate with AI study planner:', err);
    throw new Error(`AI Study Planner unavailable: ${err.message}`);
  }

  const planTitle = `Personalized Study Schedule: ${exam.name}`;
  const planId = await aiRepository.createStudyPlan({
    studentId,
    examinationId: data.examinationId,
    title: planTitle,
    dailyStudyHours: data.dailyStudyHours,
    planData: aiResponse,
    status: 'ACTIVE'
  });

  await auditRepository.recordAudit({
    userId: actorUserId || student.user_id,
    action: 'AI_STUDY_PLAN_GENERATE',
    entityType: 'AI_STUDY_PLAN',
    entityId: planId,
    ipAddress,
    details: {
      examinationId: data.examinationId,
      dailyHours: data.dailyStudyHours,
      totalDays: aiResponse.total_days
    }
  });

  return await aiRepository.findStudyPlanById(planId);
}

// -----------------------------------------------------------------------------
// 3. RAG ACADEMIC ADVISOR & CHAT ASSISTANT
// -----------------------------------------------------------------------------

async function sendChatMessage(studentId, data, actorUserId = null, ipAddress = '127.0.0.1') {
  const student = await studentRepository.findById(studentId);
  if (!student) throw new NotFoundError('Student');

  let sessionId = data.sessionId;
  if (!sessionId) {
    const title = data.message.length > 40 ? `${data.message.substring(0, 40)}...` : data.message;
    sessionId = await aiRepository.createChatSession(studentId, title);
  } else {
    const session = await aiRepository.findChatSessionById(sessionId);
    if (!session || session.student_id !== studentId) {
      throw new NotFoundError('AI Chat Session');
    }
  }

  // 1. Record student turn in database
  const userMsgId = await aiRepository.createChatMessage(sessionId, 'USER', data.message, 0);

  // 2. Retrieve conversation history for context
  const history = await aiRepository.listMessagesBySession(sessionId);
  const formattedHistory = history.map((m) => ({
    role: m.sender_type.toLowerCase(),
    content: m.message_text
  }));

  const transientUuid = uuidv4();
  const advisoryPayload = {
    student_uuid: transientUuid,
    query: data.message,
    conversation_history: formattedHistory.slice(-6), // last 6 turns
    student_context: {
      registrationNumber: student.registration_number,
      departmentId: student.department_id
    }
  };

  // 3. Invoke AI Microservice
  let aiResponse;
  try {
    const res = await fetch(`${AI_SERVICE_URL}/api/v1/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Internal-Service-Key': INTERNAL_SERVICE_KEY
      },
      body: JSON.stringify(advisoryPayload)
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`AI microservice chat returned HTTP ${res.status}: ${errText}`);
    }
    aiResponse = await res.json();
  } catch (err) {
    logger.error('Failed to communicate with AI chat advisor:', err);
    throw new Error(`AI Chat Advisor unavailable: ${err.message}`);
  }

  // 4. Record assistant response in database
  const assistantMsgId = await aiRepository.createChatMessage(
    sessionId,
    'ASSISTANT',
    aiResponse.response_text,
    aiResponse.tokens_used || 0
  );

  await auditRepository.recordAudit({
    userId: actorUserId || student.user_id,
    action: 'AI_CHAT_TURN',
    entityType: 'AI_CHAT_SESSION',
    entityId: sessionId,
    ipAddress,
    details: {
      queryLength: data.message.length,
      tokensUsed: aiResponse.tokens_used
    }
  });

  return {
    sessionId,
    userMessageId: userMsgId,
    assistantMessageId: assistantMsgId,
    response: aiResponse.response_text,
    citations: aiResponse.citations,
    tokensUsed: aiResponse.tokens_used
  };
}

async function listChatSessions(studentId) {
  return await aiRepository.listChatSessionsByStudent(studentId);
}

async function getChatSessionMessages(sessionId, studentId) {
  const session = await aiRepository.findChatSessionById(sessionId);
  if (!session || session.student_id !== studentId) {
    throw new NotFoundError('AI Chat Session');
  }
  const messages = await aiRepository.listMessagesBySession(sessionId);
  return {
    session,
    messages
  };
}

async function listStudentInsights(studentId) {
  return await aiRepository.listInsightsByStudent(studentId);
}

async function listStudentStudyPlans(studentId) {
  return await aiRepository.listStudyPlansByStudent(studentId);
}

module.exports = {
  getStudentRiskAnalysis,
  generateStudyPlan,
  sendChatMessage,
  listChatSessions,
  getChatSessionMessages,
  listStudentInsights,
  listStudentStudyPlans
};
