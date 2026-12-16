const test = require('node:test');
const assert = require('node:assert/strict');
const { prisma } = require('../dist/database/prisma');
const { ClassroomsService } = require('../dist/modules/classrooms/classrooms.service');

async function analyticsFor(studentIds, submissions) {
  const originals = [prisma.classroom.findMany, prisma.testSubmission.findMany];
  prisma.classroom.findMany = async () => [
    { members: studentIds.map((id) => ({ student: { id, fullName: id } })) },
  ];
  prisma.testSubmission.findMany = async () =>
    submissions.map(([studentId, score, proficiencyLevel], index) => ({
      id: `sub-${index}`, studentId, score, proficiencyLevel,
      completedAt: new Date(Date.UTC(2026, 0, 30 - index)),
    }));
  try {
    return await new ClassroomsService().getTeacherAnalytics('teacher');
  } finally {
    [prisma.classroom.findMany, prisma.testSubmission.findMany] = originals;
  }
}

const counts = (result) => result.levels.map((level) => level.count);
const percents = (result) => result.levels.map((level) => level.percent);

test('a class where nobody has submitted shows no invented numbers', async () => {
  const result = await analyticsFor(['a', 'b', 'c'], []);
  assert.equal(result.avgScore, null);
  assert.equal(result.completionRate, 0);
  assert.deepEqual(counts(result), [0, 0, 0]);
  assert.deepEqual(percents(result), ['0%', '0%', '0%']);
});

test('a real average of zero stays zero', async () => {
  const result = await analyticsFor(['a'], [['a', 0, 'BASIC']]);
  assert.equal(result.avgScore, 0);
  assert.deepEqual(counts(result), [1, 0, 0]);
});

test('completion rate is the share of students with at least one submission', async () => {
  const result = await analyticsFor(['a', 'b', 'c', 'd'], [['a', 100, 'ADVANCED']]);
  assert.equal(result.completionRate, 25);
});

test('each student is counted once, by their most recent submission', async () => {
  // Thứ tự mới nhất trước, như query `orderBy completedAt desc`.
  const result = await analyticsFor(['a', 'b'], [
    ['a', 100, 'ADVANCED'],
    ['b', 75, 'APPLIED'],
    ['a', 25, 'BASIC'],
    ['a', 0, 'BASIC'],
  ]);
  assert.equal(result.totalSubmissions, 4);
  assert.equal(result.avgScore, 50);
  assert.equal(result.completionRate, 100);
  assert.deepEqual(counts(result), [0, 1, 1]);
  assert.deepEqual(percents(result), ['0%', '50%', '50%']);
});
