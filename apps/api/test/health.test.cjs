const test = require('node:test');
const assert = require('node:assert/strict');
const { Logger } = require('@nestjs/common');
const { prisma } = require('../dist/database/prisma');
const { HealthService } = require('../dist/health.service');

async function check(queryRaw, storageResult) {
  const originalQuery = prisma.$queryRaw;
  const originalLog = Logger.prototype.error;
  const logged = [];
  prisma.$queryRaw = queryRaw;
  Logger.prototype.error = (message) => logged.push(String(message));
  try {
    const report = await new HealthService({ testConnection: async () => storageResult }).check();
    return { report, logged };
  } finally {
    prisma.$queryRaw = originalQuery;
    Logger.prototype.error = originalLog;
  }
}

const storageOk = { success: true, objectCount: 3, message: "Connected to bucket 'assets'" };

test('healthy services report only their status', async () => {
  const { report } = await check(async () => [{ 1: 1 }], storageOk);
  assert.equal(report.status, 'ok');
  assert.deepEqual(Object.keys(report.services.neonPostgres).sort(), ['responseTimeMs', 'status']);
  assert.deepEqual(report.services.neonObjectStorage, { status: 'ok' });
});

test('a database error is logged on the server and never returned to the caller', async () => {
  const secret = "Can't reach database server at ep-private-host.neon.tech:5432";
  const { report, logged } = await check(async () => { throw new Error(secret); }, storageOk);
  assert.equal(report.status, 'degraded');
  assert.deepEqual(report.services.neonPostgres, { status: 'error', responseTimeMs: 0 });
  assert.ok(!JSON.stringify(report).includes('ep-private-host'));
  assert.ok(logged.some((line) => line.includes(secret)));
});

test('a storage error message is not returned to the caller', async () => {
  const { report } = await check(async () => [], {
    success: false, objectCount: 0, message: 'The AWS Access Key Id AKIAEXAMPLE does not exist',
  });
  assert.equal(report.status, 'degraded');
  assert.deepEqual(report.services.neonObjectStorage, { status: 'error' });
  assert.ok(!JSON.stringify(report).includes('AKIAEXAMPLE'));
});
