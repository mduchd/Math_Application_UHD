require('reflect-metadata');
const test = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const { prisma } = require('../dist/database/prisma');
const { AuthService } = require('../dist/modules/auth/auth.service');
const { StudentLoginLimiter } = require('../dist/modules/auth/student-login-limiter');
const { getJwtSecret } = require('../dist/modules/auth/jwt-secret');
const { ClassroomsService } = require('../dist/modules/classrooms/classrooms.service');

const jwt = { sign: () => 'token' };
const guest = { id: 'guest', role: 'STUDENT', fullName: 'Bé An', username: null, pinHash: null, passwordHash: null, googleId: null, gradeLevel: 3 };

async function withUserMocks(mocks, run) {
  const original = {};
  for (const [name, mock] of Object.entries(mocks)) {
    original[name] = prisma.user[name];
    prisma.user[name] = mock;
  }
  try { return await run(); } finally { Object.assign(prisma.user, original); }
}

for (const [label, patch] of [
  ['student with a PIN', { pinHash: 'existing' }],
  ['account with a password', { passwordHash: 'existing' }],
  ['Google account', { googleId: 'google-1' }],
  ['teacher', { role: 'TEACHER' }],
]) {
  test(`guest upgrade is refused for a ${label}`, async () => {
    let wrote = false;
    await withUserMocks({
      findUnique: async () => ({ ...guest, ...patch }),
      updateMany: async () => { wrote = true; return { count: 1 }; },
    }, () => assert.rejects(new AuthService(jwt, new StudentLoginLimiter()).upgradeGuest('guest', { pin: '0000' }), { status: 403 }));
    assert.equal(wrote, false);
  });
}

test('a real guest can set a PIN, and the write is conditional on still being a guest', async () => {
  let query;
  const result = await withUserMocks({
    findUnique: async () => guest,
    updateMany: async (args) => { query = args; return { count: 1 }; },
    findUniqueOrThrow: async () => ({ ...guest, ...query.data }),
  }, () => new AuthService(jwt, new StudentLoginLimiter()).upgradeGuest('guest', { pin: '2580' }));
  assert.deepEqual(query.where, { id: 'guest', role: 'STUDENT', pinHash: null, passwordHash: null, googleId: null });
  assert.ok(await bcrypt.compare('2580', query.data.pinHash));
  assert.equal(result.user.isGuest, false);
  assert.equal(result.user.pinHash, undefined);
});

test('guest upgrade is refused when another request claimed the account first', async () => {
  await withUserMocks({
    findUnique: async () => guest,
    updateMany: async () => ({ count: 0 }),
  }, () => assert.rejects(new AuthService(jwt, new StudentLoginLimiter()).upgradeGuest('guest', { pin: '2580' }), { status: 403 }));
});

test('five wrong PINs lock the account, even for the right PIN and another alias', async () => {
  const user = { ...guest, username: 'an_1', pinHash: await bcrypt.hash('2580', 4) };
  await withUserMocks({ findFirst: async () => user }, async () => {
    const service = new AuthService(jwt, new StudentLoginLimiter());
    for (let i = 0; i < 5; i++) {
      await assert.rejects(service.loginStudent({ identifier: 'an_1', pin: '0000' }, `10.0.0.${i}`), { status: 401 });
    }
    await assert.rejects(service.loginStudent({ identifier: 'Bé An', pin: '2580' }, '10.0.0.99'), { status: 429 });
  });
});

test('parallel guesses cannot get past the attempt limit', async () => {
  const user = { ...guest, pinHash: await bcrypt.hash('2580', 4) };
  await withUserMocks({ findFirst: async () => user }, async () => {
    const service = new AuthService(jwt, new StudentLoginLimiter());
    const results = await Promise.allSettled(
      Array.from({ length: 40 }, () => service.loginStudent({ identifier: 'an', pin: '0000' }, '10.0.0.1')),
    );
    assert.equal(results.filter((r) => r.reason.status === 401).length, 5);
    assert.equal(results.filter((r) => r.reason.status === 429).length, 35);
  });
});

test('a correct PIN resets the account counter', () => {
  const limiter = new StudentLoginLimiter();
  for (let i = 0; i < 4; i++) limiter.begin('a', 'ip');
  limiter.begin('a', 'ip').succeeded();
  for (let i = 0; i < 5; i++) assert.doesNotThrow(() => limiter.begin('a', 'ip'));
});

test('the lock expires after 15 minutes', () => {
  const limiter = new StudentLoginLimiter();
  for (let i = 0; i < 5; i++) limiter.begin('a', 'ip', 1000);
  assert.throws(() => limiter.begin('a', 'ip', 1000 + 14 * 60_000), { status: 429 });
  assert.doesNotThrow(() => limiter.begin('a', 'ip', 1000 + 15 * 60_000));
});

test('one address spraying many accounts is stopped, and its own successful login does not reset that', () => {
  const limiter = new StudentLoginLimiter();
  for (let i = 0; i < 99; i++) limiter.begin(`account-${i}`, 'attacker');
  limiter.begin('own-account', 'attacker').succeeded();
  limiter.begin('account-99', 'attacker');
  assert.throws(() => limiter.begin('account-100', 'attacker'), { status: 429 });
  assert.doesNotThrow(() => limiter.begin('account-100', 'someone-else'));
});

test('demo students are created without any way to sign in', async () => {
  const created = [];
  const originals = [prisma.classroom.findFirst, prisma.classroomMember.create, prisma.testSubmission.create];
  prisma.classroom.findFirst = async () => ({ id: 'class-1' });
  prisma.classroomMember.create = async () => ({});
  prisma.testSubmission.create = async () => ({});
  try {
    await withUserMocks({
      create: async ({ data }) => { created.push(data); return { id: `s${created.length}` }; },
    }, () => new ClassroomsService().seedDemoClass('teacher'));
  } finally {
    [prisma.classroom.findFirst, prisma.classroomMember.create, prisma.testSubmission.create] = originals;
  }
  assert.equal(created.length, 3);
  for (const data of created) {
    assert.equal(data.pinHash, undefined);
    assert.equal(data.passwordHash, undefined);
    assert.equal(data.googleId, undefined);
  }
});

test('JWT secret must exist, and must not be the public sample value in production', () => {
  assert.throws(() => getJwtSecret({}), /JWT_SECRET/);
  assert.throws(() => getJwtSecret({ JWT_SECRET: '   ' }), /JWT_SECRET/);
  const sample = 'kid_elearning_super_secret_jwt_key_2026';
  assert.throws(() => getJwtSecret({ JWT_SECRET: sample, NODE_ENV: 'production' }), /công khai/);
  assert.throws(() => getJwtSecret({ JWT_SECRET: sample, RENDER: 'true' }), /công khai/);
  assert.throws(() => getJwtSecret({ JWT_SECRET: 'short', NODE_ENV: 'production' }), /32/);
  const good = 'x'.repeat(48);
  assert.equal(getJwtSecret({ JWT_SECRET: good, NODE_ENV: 'production' }), good);
});
