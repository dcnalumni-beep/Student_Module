/**
 * Phase 16 Verification Test Suite: AI Academic Assistant & Predictive Analytics Microservice
 */

const path = require('path');
const dotenv = require('dotenv');
const { spawn } = require('child_process');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const { pool } = require('../src/config/database');
const app = require('../src/app');

const TEST_PORT = 6005;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}/api/v1`;
const AI_SERVICE_URL = 'http://127.0.0.1:8000';
const INTERNAL_SERVICE_KEY = process.env.INTERNAL_SERVICE_KEY || 'sec_int_key_99381749284719284719';

async function waitForAiService(maxRetries = 20, delayMs = 500) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const res = await fetch(`${AI_SERVICE_URL}/api/v1/health`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      // service not ready yet
    }
    await new Promise((r) => setTimeout(r, delayMs));
  }
  throw new Error(`AI Microservice failed to become healthy at ${AI_SERVICE_URL} within ${maxRetries * delayMs}ms`);
}

async function runAiTests() {
  console.log('========================================================');
  console.log('PHASE 16: AI ACADEMIC ASSISTANT & PREDICTIVE ANALYTICS');
  console.log('========================================================\n');

  // 1. Launch Python FastAPI microservice as child process
  console.log('1. Starting Python FastAPI AI Microservice on port 8000...');
  const pythonEnv = {
    ...process.env,
    PYTHONPATH: path.resolve(__dirname, '../../ai_service')
  };

  const aiProcess = spawn(
    'python',
    ['-m', 'uvicorn', 'app.main:app', '--host', '127.0.0.1', '--port', '8000'],
    {
      env: pythonEnv,
      cwd: path.resolve(__dirname, '../../ai_service')
    }
  );

  aiProcess.stderr.on('data', (d) => {
    const text = d.toString();
    if (text.includes('ERROR') || text.includes('Traceback')) {
      console.error('[AI Microservice Error]:', text);
    }
  });

  const server = app.listen(TEST_PORT);

  try {
    const health = await waitForAiService();
    console.log(`✓ AI Microservice Online: [${health.service} v${health.version}]`);
    console.log(`  Model Loaded: ${health.model_loaded} | Knowledge Base Loaded: ${health.knowledge_base_loaded}\n`);

    // ------------------------------------------------------------------
    // 0. AUTHENTICATION HANDSHAKE
    // ------------------------------------------------------------------
    console.log('0. Authenticating as Administrator and Loading Prerequisites...');
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@institution.edu',
        password: 'Admin@2026NewPass!'
      })
    });
    const loginBody = await loginRes.json();
    if (loginRes.status !== 200 || !loginBody.data.accessToken) {
      throw new Error(`Admin auth failed: ${JSON.stringify(loginBody)}`);
    }
    const token = loginBody.data.accessToken;
    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    };

    // Load prerequisites (Student, Subject, Exam)
    const studsRes = await fetch(`${BASE_URL}/students`, { headers: authHeaders });
    const students = (await studsRes.json()).data;
    const student1 = students[0];

    const subsRes = await fetch(`${BASE_URL}/subjects`, { headers: authHeaders });
    const subjects = (await subsRes.json()).data;
    const subject1 = subjects[0];

    // Load or create examination series
    const examsRes = await fetch(`${BASE_URL}/examinations`, { headers: authHeaders });
    const examinations = (await examsRes.json()).data;
    let examination = examinations[0];

    console.log('✓ Prerequisites Loaded:');
    console.log(`  - Student:     [${student1.registration_number}] ${student1.first_name} ${student1.last_name} (ID: ${student1.id})`);
    console.log(`  - Subject:     [${subject1.code}] "${subject1.name}" (ID: ${subject1.id})`);
    console.log(`  - Examination: [${examination.code}] "${examination.name}" (ID: ${examination.id})\n`);

    // Clean previous AI test artifacts
    await pool.query('DELETE FROM ai_chat_messages');
    await pool.query('DELETE FROM ai_chat_sessions');
    await pool.query('DELETE FROM ai_study_plans');
    await pool.query('DELETE FROM ai_performance_insights');

    // ------------------------------------------------------------------
    // TEST 1: Microservice Health & Model Artifact Probe
    // ------------------------------------------------------------------
    console.log('TEST 1: Microservice Health Probe (GET /api/v1/health)...');
    const directHealthRes = await fetch(`${AI_SERVICE_URL}/api/v1/health`);
    const directHealth = await directHealthRes.json();
    if (directHealthRes.status !== 200 || !directHealth.model_loaded || !directHealth.knowledge_base_loaded) {
      throw new Error(`Health probe check failed: ${JSON.stringify(directHealth)}`);
    }
    console.log(`✓ AI Microservice confirmed healthy with Scikit-learn model and RAG knowledge base.\n`);

    // ------------------------------------------------------------------
    // TEST 2: Direct Scikit-Learn Inference & Feature Explainability
    // ------------------------------------------------------------------
    console.log('TEST 2: Direct Scikit-Learn Model Inference (POST /api/v1/risk-score)...');
    const directRiskRes = await fetch(`${AI_SERVICE_URL}/api/v1/risk-score`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Internal-Service-Key': INTERNAL_SERVICE_KEY
      },
      body: JSON.stringify({
        student_uuid: 'syn-test-uuid-001',
        cumulative_attendance_pct: 62.5,  // Below 75%
        attendance_delta_3wk: -8.0,        // Steep downward trend
        internal_exam_avg: 42.0,           // Marginal score
        internal_exam_variance: 14.5,
        assignment_completion_pct: 55.0,   // Low submission
        assignment_ontime_ratio: 0.60,
        fee_overdue_flag: 1,               // Pending fees
        library_borrow_count: 1
      })
    });
    const directRisk = await directRiskRes.json();
    if (directRiskRes.status !== 200 || !directRisk.risk_level) {
      throw new Error(`Direct risk scoring failed: ${JSON.stringify(directRisk)}`);
    }
    console.log(`✓ Direct Model Prediction Result:`);
    console.log(`  Risk Score: ${directRisk.risk_score} | Severity Level: [${directRisk.risk_level}]`);
    console.log(`  Top Contributing Factor: ${directRisk.primary_contributing_factors[0].feature_name} (${directRisk.primary_contributing_factors[0].impact})`);
    console.log(`  Recommendation: "${directRisk.recommendations[0]}"\n`);

    // ------------------------------------------------------------------
    // TEST 3: Internal Security Gateway Guard
    // ------------------------------------------------------------------
    console.log('TEST 3: Internal Security Gateway Guard (Missing X-Internal-Service-Key)...');
    const unauthorizedRes = await fetch(`${AI_SERVICE_URL}/api/v1/risk-score`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        student_uuid: 'unauth-probe',
        cumulative_attendance_pct: 85.0,
        internal_exam_avg: 75.0
      })
    });
    if (unauthorizedRes.status !== 403 && unauthorizedRes.status !== 422) {
      throw new Error(`Expected HTTP 403/422 on unauthenticated AI service call, got: ${unauthorizedRes.status}`);
    }
    console.log(`✓ Microservice boundary protected with HTTP ${unauthorizedRes.status} Forbidden.\n`);

    // ------------------------------------------------------------------
    // TEST 4: Node.js Backend Orchestrated Risk Analysis
    // ------------------------------------------------------------------
    console.log('TEST 4: Backend Orchestrated Risk Analysis (GET /ai/risk-analysis/:studentId)...');
    const riskAnalysisRes = await fetch(`${BASE_URL}/ai/risk-analysis/${student1.id}?subjectId=${subject1.id}`, {
      headers: authHeaders
    });
    const riskAnalysisBody = await riskAnalysisRes.json();
    if (riskAnalysisRes.status !== 200 || !riskAnalysisBody.data.riskAnalysis) {
      throw new Error(`Backend risk analysis failed: ${JSON.stringify(riskAnalysisBody)}`);
    }
    const report = riskAnalysisBody.data;
    console.log(`✓ Orchestrated Academic Risk Analysis Generated:`);
    console.log(`  Student: [${report.student.registrationNumber}] ${report.student.fullName}`);
    console.log(`  Live Attendance: ${report.metrics.attendancePercentage}% | Exam Avg: ${report.metrics.examAverage}%`);
    console.log(`  Predicted Risk Level: [${report.riskAnalysis.risk_level}] (Probability: ${report.riskAnalysis.risk_score})\n`);

    // ------------------------------------------------------------------
    // TEST 5: Historical Performance Insights Retrieval
    // ------------------------------------------------------------------
    console.log('TEST 5: Historical Performance Insights (GET /ai/insights/student/:id)...');
    const insightsRes = await fetch(`${BASE_URL}/ai/insights/student/${student1.id}`, { headers: authHeaders });
    const insightsBody = await insightsRes.json();
    if (insightsRes.status !== 200 || !insightsBody.data || insightsBody.data.length === 0) {
      throw new Error(`Failed to retrieve stored insights: ${JSON.stringify(insightsBody)}`);
    }
    console.log(`✓ Performance Insights Ledger: Found ${insightsBody.data.length} recorded insight(s).`);
    console.log(`  Persisted Subject: [${insightsBody.data[0].subject_code}] | Risk: [${insightsBody.data[0].risk_level}]\n`);

    // ------------------------------------------------------------------
    // TEST 6: Personalized Exam Study Plan Generation
    // ------------------------------------------------------------------
    console.log('TEST 6: Personalized Exam Study Plan Generation (POST /ai/study-plan)...');
    const planRes = await fetch(`${BASE_URL}/ai/study-plan`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        studentId: student1.id,
        examinationId: examination.id,
        dailyStudyHours: 4.5,
        weakTopics: ['Distributed Consensus Algorithms', 'Memory Virtualization Page Tables']
      })
    });
    const planBody = await planRes.json();
    if (planRes.status !== 201 || !planBody.data.id) {
      throw new Error(`Failed to generate study plan: ${JSON.stringify(planBody)}`);
    }
    const studyPlan = planBody.data;
    const planData = typeof studyPlan.plan_data === 'string' ? JSON.parse(studyPlan.plan_data) : studyPlan.plan_data;
    console.log(`✓ Personalized Study Plan Created: ID ${studyPlan.id}`);
    console.log(`  Exam: "${studyPlan.examination_name}" | Daily Target: ${studyPlan.daily_study_hours} Hours/day`);
    console.log(`  Total Schedule Duration: ${planData.total_days} Days across ${planData.schedule[0].sessions.length} daily sessions.`);
    console.log(`  Sample Session 1: [${planData.schedule[0].sessions[0].subject_code}] ${planData.schedule[0].sessions[0].topic}`);
    console.log(`  Strategic Advice: "${planData.strategic_advice[0]}"\n`);

    // ------------------------------------------------------------------
    // TEST 7: Study Plan Retrieval
    // ------------------------------------------------------------------
    console.log('TEST 7: Study Plan Retrieval (GET /ai/study-plans/student/:id)...');
    const studentPlansRes = await fetch(`${BASE_URL}/ai/study-plans/student/${student1.id}`, { headers: authHeaders });
    const studentPlansBody = await studentPlansRes.json();
    if (studentPlansRes.status !== 200 || studentPlansBody.data.length === 0) {
      throw new Error(`Failed to retrieve student study plans: ${JSON.stringify(studentPlansBody)}`);
    }
    console.log(`✓ Found ${studentPlansBody.data.length} active study plan(s) for Student ${student1.registration_number}.\n`);

    // ------------------------------------------------------------------
    // TEST 8: RAG Institutional Regulations Query
    // ------------------------------------------------------------------
    console.log('TEST 8: RAG Institutional Regulations Query (POST /ai/chat)...');
    const chat1Res = await fetch(`${BASE_URL}/ai/chat`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        studentId: student1.id,
        message: 'What happens if my attendance is 71%? Am I eligible for medical condonation?'
      })
    });
    const chat1Body = await chat1Res.json();
    if (chat1Res.status !== 200 || !chat1Body.data.response) {
      throw new Error(`Failed to get advisory chat response: ${JSON.stringify(chat1Body)}`);
    }
    const chatTurn1 = chat1Body.data;
    console.log(`✓ AI Advisor Grounded Dialogue Response (Session ID: ${chatTurn1.sessionId}):`);
    console.log(`  Response Summary:\n  "${chatTurn1.response.substring(0, 180)}..."`);
    console.log(`  Retrieved Citations: ${chatTurn1.citations.length} policy regulation(s) referenced.`);
    chatTurn1.citations.forEach((c) => {
      console.log(`    - [${c.section}] "${c.title}" (Relevance: ${c.relevance_score})`);
    });
    console.log('');

    if (chatTurn1.citations.length === 0) {
      throw new Error('Expected at least 1 grounded policy citation from RAG knowledge base');
    }

    // ------------------------------------------------------------------
    // TEST 9: Multi-Turn Conversation Threading
    // ------------------------------------------------------------------
    console.log('TEST 9: Multi-Turn Conversation Threading (POST /ai/chat with sessionId)...');
    const chat2Res = await fetch(`${BASE_URL}/ai/chat`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        studentId: student1.id,
        sessionId: chatTurn1.sessionId,
        message: 'Understood. What is the letter grade scale and grade point for scoring 85% in examinations?'
      })
    });
    const chat2Body = await chat2Res.json();
    if (chat2Res.status !== 200 || chat2Body.data.sessionId !== chatTurn1.sessionId) {
      throw new Error(`Multi-turn session threading failed: ${JSON.stringify(chat2Body)}`);
    }
    const chatTurn2 = chat2Body.data;
    console.log(`✓ Multi-Turn Thread Maintained (Session ID: ${chatTurn2.sessionId}):`);
    console.log(`  Response Summary:\n  "${chatTurn2.response.substring(0, 180)}..."`);
    console.log(`  Retrieved Citations: ${chatTurn2.citations.length} citation(s) (Grading Policy Grounded).\n`);

    // ------------------------------------------------------------------
    // TEST 10: Chat Sessions Roster & Audit Trail Lineage
    // ------------------------------------------------------------------
    console.log('TEST 10: Chat Sessions Roster & Audit Lineage (GET /ai/chat/sessions)...');
    const sessionsRes = await fetch(`${BASE_URL}/ai/chat/sessions?studentId=${student1.id}`, { headers: authHeaders });
    const sessionsBody = await sessionsRes.json();
    if (sessionsRes.status !== 200 || sessionsBody.data.length === 0) {
      throw new Error(`Failed to list chat sessions: ${JSON.stringify(sessionsBody)}`);
    }
    const sessionItem = sessionsBody.data[0];
    console.log(`✓ Active Chat Threads: Found ${sessionsBody.data.length} session thread(s).`);
    console.log(`  Session ID: ${sessionItem.id} | Title: "${sessionItem.title}" | Messages: ${sessionItem.message_count}`);

    // Verify Audit Logs
    const [auditLogs] = await pool.query(
      `SELECT action, entity_type, entity_id, created_at 
       FROM audit_logs 
       WHERE action LIKE 'AI_%' 
       ORDER BY id DESC 
       LIMIT 6;`
    );
    console.log(`✓ Found ${auditLogs.length} recent AI Audit Logs:`);
    auditLogs.forEach((log) => {
      console.log(`  - [${log.action}] on ${log.entity_type} (ID: ${log.entity_id}) at ${log.created_at}`);
    });

    console.log('\n========================================================');
    console.log('ALL PHASE 16 VERIFICATION TESTS PASSED SUCCESSFULLY (10/10)!');
    console.log('========================================================\n');

  } catch (error) {
    console.error('\n❌ PHASE 16 VERIFICATION FAILED:');
    console.error(error);
    process.exitCode = 1;
  } finally {
    server.close();
    aiProcess.kill();
  }
}

runAiTests().then(() => {
  pool.end();
});

