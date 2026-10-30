const test = require('node:test');
const assert = require('node:assert/strict');
const { prisma } = require('../dist/database/prisma');
const { TeacherStudentsService } = require('../dist/modules/classrooms/teacher-students.service');

test('teacher student list is limited to approved members of their own classes', async () => {
  const original = prisma.classroomMember.findMany;
  let query;
  prisma.classroomMember.findMany = async (args) => { query = args; return []; };
  try {
    assert.deepEqual(await new TeacherStudentsService().list('teacher-1'), []);
    assert.deepEqual(query.where, { status: 'APPROVED', classroom: { teacherId: 'teacher-1' } });
    assert.equal(query.select.student.select.testSubmissions.take, 1);
  } finally { prisma.classroomMember.findMany = original; }
});
