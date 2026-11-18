/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Multi-Tier Server Health Check & Diagnostic Probe
 *
 * Can be invoked by PM2, Prometheus blackbox exporter, or cron to verify
 * all 3 application tiers (MySQL, Node.js API, Python AI microservice).
 */

const path = require('path');
try {
  require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
} catch {
  require('../backend/node_modules/dotenv').config({ path: path.resolve(__dirname, '../.env') });
}

const { pool, query } = require('../backend/src/config/database');

const API_PORT = process.env.PORT || 3000;
const API_URL = `http://127.0.0.1:${API_PORT}/api/v1/health`;
const AI_SERVICE_URL = (process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000') + '/api/v1/health';
const INTERNAL_SERVICE_KEY = process.env.INTERNAL_SERVICE_KEY || 'sec_int_key_99381749284719284719';

async function checkHealth() {
  const result = {
    status: 'HEALTHY',
    timestamp: new Date().toISOString(),
    tiers: {
      database: { status: 'UNKNOWN' },
      apiGateway: { status: 'UNKNOWN' },
      aiMicroservice: { status: 'UNKNOWN' }
    }
  };

  // 1. MySQL Tier Health
  const dbStart = Date.now();
  try {
    const [tableRows] = await query(`
      SELECT COUNT(*) AS table_count 
      FROM information_schema.tables 
      WHERE table_schema = DATABASE();
    `);
    result.tiers.database = {
      status: 'UP',
      latencyMs: Date.now() - dbStart,
      tableCount: tableRows[0].table_count
    };
  } catch (err) {
    result.status = 'DEGRADED';
    result.tiers.database = {
      status: 'DOWN',
      error: err.message
    };
  }

  // 2. Node.js API Tier Health
  const apiStart = Date.now();
  try {
    const apiRes = await fetch(API_URL, { signal: AbortSignal.timeout(3000) });
    if (apiRes.ok) {
      const apiBody = await apiRes.json();
      result.tiers.apiGateway = {
        status: 'UP',
        latencyMs: Date.now() - apiStart,
        version: apiBody.data?.version || '1.0.0',
        uptimeSeconds: apiBody.data?.uptime || 0
      };
    } else {
      result.status = 'DEGRADED';
      result.tiers.apiGateway = { status: 'ERROR', httpStatus: apiRes.status };
    }
  } catch (err) {
    result.status = 'DEGRADED';
    result.tiers.apiGateway = { status: 'DOWN', error: err.message };
  }

  // 3. Python AI Microservice Tier Health
  const aiStart = Date.now();
  try {
    const aiRes = await fetch(AI_SERVICE_URL, {
      headers: { 'X-Internal-Service-Key': INTERNAL_SERVICE_KEY },
      signal: AbortSignal.timeout(3000)
    });
    if (aiRes.ok) {
      const aiBody = await aiRes.json();
      result.tiers.aiMicroservice = {
        status: 'UP',
        latencyMs: Date.now() - aiStart,
        modelLoaded: aiBody.data?.model_loaded ?? true
      };
    } else {
      result.status = 'DEGRADED';
      result.tiers.aiMicroservice = { status: 'ERROR', httpStatus: aiRes.status };
    }
  } catch (err) {
    // If AI service is intentionally down during off-peak, flag as degraded
    result.status = 'DEGRADED';
    result.tiers.aiMicroservice = { status: 'OFFLINE', error: err.message };
  }

  return result;
}

if (require.main === module) {
  checkHealth()
    .then((res) => {
      console.log(JSON.stringify(res, null, 2));
      process.exit(res.status === 'HEALTHY' || res.status === 'DEGRADED' ? 0 : 1);
    })
    .catch((err) => {
      console.error(JSON.stringify({ status: 'DOWN', error: err.message }));
      process.exit(1);
    })
    .finally(async () => {
      await pool.end();
    });
}

module.exports = checkHealth;
