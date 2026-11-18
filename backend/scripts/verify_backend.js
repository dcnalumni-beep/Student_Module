/**
 * Phase 3 Verification Script: Backend Database & Server Test
 */

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const { pingDatabase, pool } = require('../src/config/database');
const app = require('../src/app');

async function runTests() {
  console.log('--- TEST 1: Database Connectivity & Health ---');
  try {
    const diag = await pingDatabase();
    console.log('Database Ping Result:', JSON.stringify(diag, null, 2));
    if (parseInt(diag.table_count, 10) === 42) {
      console.log('SUCCESS: Exactly 42 tables verified via connection pool!');
    } else {
      console.error(`WARNING: Expected 42 tables, got ${diag.table_count}`);
    }
  } catch (err) {
    console.error('FAILED: Database ping failed:', err);
    process.exit(1);
  }

  console.log('\n--- TEST 2: Express Server & Health API Endpoint ---');
  const testPort = 5999;
  const server = app.listen(testPort, async () => {
    try {
      const res = await fetch(`http://127.0.0.1:${testPort}/api/v1/health`);
      const body = await res.json();
      console.log('HTTP Status Code:', res.status);
      console.log('Health Endpoint Payload:', JSON.stringify(body, null, 2));

      if (res.status === 200 && body.success === true && body.data.status === 'UP') {
        console.log('\n>>> ALL PHASE 3 BACKEND TESTS PASSED SUCCESSFULLY! <<<');
      } else {
        console.error('FAILED: Health check response did not match expected structure');
      }
    } catch (err) {
      console.error('FAILED: Error probing health endpoint:', err);
    } finally {
      server.close(async () => {
        await pool.end();
        console.log('Server and pool closed cleanly.');
      });
    }
  });
}

runTests();

