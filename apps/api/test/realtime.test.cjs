require('reflect-metadata');
const test = require('node:test');
const assert = require('node:assert/strict');
const { Module } = require('@nestjs/common');
const { NestFactory } = require('@nestjs/core');
const { JwtService } = require('@nestjs/jwt');
const { io } = require('socket.io-client');
const { prisma } = require('../dist/database/prisma');
const { ClassRealtimeGateway } = require('../dist/modules/socket/class-realtime.gateway');

test('authorized classroom socket receives join request after room subscription', { timeout: 10000 }, async () => {
  const oldUser = prisma.user.findUnique;
  const oldClass = prisma.classroom.findFirst;
  prisma.user.findUnique = async () => ({ id: 'teacher', role: 'TEACHER' });
  prisma.classroom.findFirst = async ({ where }) => where.id === 'class-1' && where.teacherId === 'teacher' ? { id: 'class-1' } : null;
  class TestModule {}
  Module({ providers: [ClassRealtimeGateway, { provide: JwtService, useValue: { verifyAsync: async () => ({ sub: 'teacher' }) } }] })(TestModule);
  const app = await NestFactory.create(TestModule, { logger: false });
  let socket;
  try {
    await app.listen(0, '127.0.0.1');
    const port = app.getHttpServer().address().port;
    socket = io(`http://127.0.0.1:${port}`, { auth: { token: 'test' }, transports: ['websocket'] });
    await new Promise((resolve, reject) => { socket.once('connect', resolve); socket.once('connect_error', reject); });
    const joined = new Promise((resolve) => socket.once('joined', resolve));
    socket.emit('join_room', { roomId: 'class_class-1' });
    assert.deepEqual(await joined, { roomId: 'class_class-1' });
    const message = new Promise((resolve) => socket.once('student_join_request', resolve));
    app.get(ClassRealtimeGateway).notifyTeacherStudentJoined('class-1', { studentName: 'Bạn nhỏ' });
    assert.equal((await message).member.studentName, 'Bạn nhỏ');
  } finally {
    socket?.disconnect();
    await app.close();
    prisma.user.findUnique = oldUser;
    prisma.classroom.findFirst = oldClass;
  }
});
