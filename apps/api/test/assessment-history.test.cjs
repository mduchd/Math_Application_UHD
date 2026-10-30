const test = require('node:test');
const assert = require('node:assert/strict');
const { prisma } = require('../dist/database/prisma');
const { AssessmentHistoryService } = require('../dist/modules/assessment/assessment-history.service');

test('history is scoped to the student and restores new and legacy plans', async () => {
  const original = prisma.testSubmission.findMany;
  let query;
  const week = { week: 1, title: 'Tuần 1', focusArea: 'Toán', recommendedLessons: [], recommendedGames: [], dailyPracticeMinutes: 15 };
  const base = { id: 'submission', score: 75, proficiencyLevel: 'APPLIED', completedAt: new Date('2026-01-01'), questionsAndAnswers: [] };
  prisma.testSubmission.findMany = async (args) => {
    query = args;
    return [
      { ...base, learningPlan: { id: 'new', level: 'APPLIED', createdAt: base.completedAt, weeklyMilestones: { summary: 'Nhận xét', strengths: ['Tốt'], areasToImprove: [], weeklyMilestones: [week], source: 'AI' } } },
      { ...base, id: 'old', learningPlan: { id: 'old-plan', level: 'APPLIED', createdAt: base.completedAt, weeklyMilestones: [week] } },
    ];
  };
  try {
    const history = await new AssessmentHistoryService().getHistory('student');
    assert.deepEqual(query.where, { studentId: 'student' });
    assert.equal(history[0].learningPlan.summary, 'Nhận xét');
    assert.equal(history[0].learningPlan.source, 'AI');
    assert.equal(history[1].learningPlan.source, 'LEGACY');
    assert.deepEqual(history[1].learningPlan.weeklyMilestones, [week]);
  } finally { prisma.testSubmission.findMany = original; }
});
