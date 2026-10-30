const test = require('node:test');
const assert = require('node:assert/strict');
const { prisma } = require('../dist/database/prisma');
const { GamesService } = require('../dist/modules/games/games.service');
const { GamificationService } = require('../dist/modules/gamification/gamification.service');
const { TeacherStudentsService } = require('../dist/modules/classrooms/teacher-students.service');
const { gameMaps, getGameGate } = require('@kid-elearning/types');
const { randomUUID } = require('node:crypto');

test('game completion persists on the test branch and is visible only to the class teacher', async () => {
  const teacher = await prisma.user.create({ data: { fullName: 'Test teacher', role: 'TEACHER' } });
  const student = await prisma.user.create({ data: { fullName: 'Test student', role: 'STUDENT' } });
  const other = await prisma.user.create({ data: { fullName: 'Other teacher', role: 'TEACHER' } });
  try {
    const classroom = await prisma.classroom.create({
      data: {
        teacherId: teacher.id,
        name: 'Test class',
        gradeLevel: 4,
        joinCode: `T${Date.now()}`,
        inviteLink: 'test',
      },
    });
    await prisma.classroomMember.create({
      data: { classroomId: classroom.id, studentId: student.id, status: 'APPROVED' },
    });
    const gamification = new GamificationService();
    const service = new GamesService(gamification);
    const gate = gameMaps[0].gates[0];
    await assert.rejects(service.complete(student.id, gameMaps[0].id, 1, ['bad', 'bad', 'bad']), {
      status: 400,
    });
    await assert.rejects(
      service.complete(
        student.id,
        gameMaps[0].id,
        2,
        gameMaps[0].gates[1].questions.map((q) => q.answer),
      ),
      { status: 403 },
    );
    const attemptId = randomUUID();
    await service.complete(
      student.id,
      gameMaps[0].id,
      1,
      gate.questions.map((q) => q.answer),
      'BASIC',
      [0],
      attemptId,
    );
    await service.complete(
      student.id,
      gameMaps[0].id,
      1,
      gate.questions.map((q) => q.answer),
      'BASIC',
      [0],
      attemptId,
    );
    assert.equal(
      (await service.history(student.id)).filter((item) => item.id === attemptId).length,
      1,
    );
    assert.deepEqual((await service.history(student.id))[0].missedIndexes, [0]);
    for (const map of gameMaps) {
      for (const nextGate of map.gates) {
        const saved = await service.complete(
          student.id,
          map.id,
          nextGate.id,
          nextGate.questions.map((q) => q.answer),
        );
        assert.equal(saved.progress.completedGate, nextGate.id);
      }
    }
    const stored = await service.list(student.id);
    assert.equal(stored.length, 6);
    assert.ok(stored.every((entry) => entry.completedGate === 5));
    const advanced = getGameGate('addition', 1, 'ADVANCED');
    await assert.rejects(
      service.complete(
        student.id,
        'addition',
        1,
        gate.questions.map((q) => q.answer),
        'ADVANCED',
      ),
      { status: 400 },
    );
    assert.equal(
      (
        await service.complete(
          student.id,
          'addition',
          1,
          advanced.questions.map((q) => q.answer),
          'ADVANCED',
        )
      ).progress.completedGate,
      5,
    );
    const summary = await gamification.getSummary(student.id);
    assert.ok(summary.experience > 0);
    assert.ok(summary.stars > 0);
    assert.ok(summary.badges.includes('first-gate'));
    assert.deepEqual(await service.list(other.id), []);
    assert.equal((await new TeacherStudentsService().list(teacher.id))[0].gameProgress.length, 6);
    assert.ok((await new TeacherStudentsService().list(teacher.id))[0].latestGameAttempt);
    assert.deepEqual(await new TeacherStudentsService().list(other.id), []);
  } finally {
    await prisma.user.deleteMany({ where: { id: { in: [teacher.id, student.id, other.id] } } });
    await prisma.$disconnect();
  }
});
