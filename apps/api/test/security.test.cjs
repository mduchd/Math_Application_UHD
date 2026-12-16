const test = require('node:test');
const assert = require('node:assert/strict');
const { prisma } = require('../dist/database/prisma');
const { LibraryService } = require('../dist/modules/library/library.service');
const { AuthService } = require('../dist/modules/auth/auth.service');
const { AssessmentService } = require('../dist/modules/assessment/assessment.service');
const { ClassRealtimeGateway } = require('../dist/modules/socket/class-realtime.gateway');

test('another user can only list public library items', async () => {
  const original = prisma.libraryItem.findMany;
  let query;
  prisma.libraryItem.findMany = async (args) => { query = args; return []; };
  try {
    await new LibraryService().getVisibleUserLibrary('author', 'other');
    assert.deepEqual(query.where, { authorId: 'author', visibility: 'PUBLIC', subject: { in: ['Toán học', 'Toán'] } });
    await new LibraryService().getVisibleUserLibrary('author', 'author');
    assert.deepEqual(query.where, { authorId: 'author', subject: { in: ['Toán học', 'Toán'] } });
  } finally { prisma.libraryItem.findMany = original; }
});

test('unverified Google tokens are rejected', async () => {
  const originalId = process.env.GOOGLE_CLIENT_ID;
  process.env.GOOGLE_CLIENT_ID = 'test-client';
  const service = new AuthService({});
  service.googleClient = { verifyIdToken: async () => { throw new Error('invalid signature'); } };
  try {
    await assert.rejects(service.googleAuth({ credential: 'header.eyJzdWIiOiJ2aWN0aW0ifQ.signature' }), { status: 401 });
  } finally {
    if (originalId === undefined) delete process.env.GOOGLE_CLIENT_ID;
    else process.env.GOOGLE_CLIENT_ID = originalId;
  }
});

test('incomplete and unknown assessment answers are rejected before saving', async () => {
  const service = new AssessmentService();
  await assert.rejects(service.gradeAssessment({ studentId: 'student', answers: {} }), { status: 400 });
  await assert.rejects(service.gradeAssessment({ studentId: 'student', answers: { q1: 'invalid', q2: 'opt_a', q3: 'opt_a', q4: 'opt_a' } }), { status: 400 });
});

test('socket rooms require an authenticated owner', async () => {
  const originalUser = prisma.user.findUnique;
  const originalClass = prisma.classroom.findFirst;
  prisma.user.findUnique = async () => ({ id: 'teacher', role: 'TEACHER' });
  prisma.classroom.findFirst = async ({ where }) => where.id === 'owned' && where.teacherId === 'teacher' ? { id: 'owned' } : null;
  const gateway = new ClassRealtimeGateway({ verifyAsync: async () => ({ sub: 'teacher' }) });
  const joined = [];
  const client = { handshake: { auth: { token: 'token' } }, join: async (room) => joined.push(room) };
  try {
    assert.equal((await gateway.handleJoinRoom(client, { roomId: 'class_other' })).event, 'forbidden');
    assert.equal((await gateway.handleJoinRoom(client, { roomId: 'class_owned' })).event, 'joined');
    assert.deepEqual(joined, ['class_owned']);
    client.handshake.auth.token = undefined;
    assert.equal((await gateway.handleJoinRoom(client, { roomId: 'class_owned' })).event, 'forbidden');
  } finally { prisma.user.findUnique = originalUser; prisma.classroom.findFirst = originalClass; }
});
