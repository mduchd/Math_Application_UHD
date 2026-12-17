const test = require('node:test');
const assert = require('node:assert/strict');
const { plainToInstance } = require('class-transformer');
const { validateSync } = require('class-validator');
const types = require('@kid-elearning/types');
const { prisma } = require('../dist/database/prisma');
const { AssessmentService } = require('../dist/modules/assessment/assessment.service');
const { SubmitAssessmentDto } = require('../dist/modules/assessment/dto/submit-assessment.dto');
const { AIPlannerService } = require('../dist/modules/ai-planner/ai-planner.service');

const questions = types.getDiagnosticTest('grade4');
const answersWith = (isRight) => Object.fromEntries(questions.map((q) => [
  q.id,
  isRight(q) ? q.correctOptionId : q.options.find((option) => option.id !== q.correctOptionId).id,
]));

async function grade(input) {
  const originals = { findFirst: prisma.user.findFirst, create: prisma.testSubmission.create };
  let stored;
  prisma.user.findFirst = async () => ({ id: 'student' });
  prisma.testSubmission.create = async ({ data }) => {
    stored = data;
    return { id: 'submission', completedAt: new Date() };
  };
  try {
    const result = await new AssessmentService().gradeAssessment({ studentId: 'student', ...input });
    return { result, stored };
  } finally {
    prisma.user.findFirst = originals.findFirst;
    prisma.testSubmission.create = originals.create;
  }
}

test('the grade 4 test has 15 questions: every topic at every level', () => {
  assert.equal(questions.length, 15);
  assert.equal(new Set(questions.map((q) => q.id)).size, 15);
  for (const topic of Object.keys(types.DIAGNOSTIC_TOPIC_LABELS)) {
    const levels = questions.filter((q) => q.topic === topic).map((q) => q.difficulty).sort();
    assert.deepEqual(levels, ['ADVANCED', 'APPLIED', 'BASIC'], topic);
  }
  for (const q of questions) {
    assert.equal(new Set(q.options.map((option) => option.text)).size, 4, q.id);
    assert.ok(q.options.some((option) => option.id === q.correctOptionId), q.id);
    assert.ok(q.audioPrompt && q.explanation, q.id);
  }
  assert.equal(new Set(questions.map((q) => q.correctOptionId)).size, 4, 'đáp án đúng nằm rải ở cả A, B, C, D');
});

test('grade 4 and students with no grade get the grade 4 test, other grades keep the general one', () => {
  assert.equal(types.diagnosticTestForGrade(4), 'grade4');
  assert.equal(types.diagnosticTestForGrade(undefined), 'grade4');
  assert.equal(types.diagnosticTestForGrade(null), 'grade4');
  for (const grade of [1, 2, 3, 5]) assert.equal(types.diagnosticTestForGrade(grade), 'general');
});

test('a grade 4 submission is scored against the grade 4 key and keeps each topic', async () => {
  const { result, stored } = await grade({
    testId: 'grade4',
    answers: answersWith((q) => q.topic !== 'FRACTIONS'),
  });
  assert.equal(result.totalQuestions, 15);
  assert.equal(result.correctCount, 12);
  assert.equal(result.score, 80);
  assert.equal(stored.questionsAndAnswers.filter((a) => a.topic === 'FRACTIONS').length, 3);
  assert.equal(types.summarizeTopics(result.review)[0].topic, 'FRACTIONS');
});

test('a finished grade 4 test counts as a complete diagnostic, a partial one does not', () => {
  const review = questions.map((q) => ({ questionId: q.id }));
  assert.ok(types.isCompleteDiagnostic(review));
  assert.ok(types.isCompleteDiagnostic(types.getDiagnosticTest('general').map((q) => ({ questionId: q.id }))));
  assert.ok(!types.isCompleteDiagnostic(review.slice(1)));
  assert.ok(!types.isCompleteDiagnostic([]));
});

test('a submission without a test id is still graded as the general test', async () => {
  const general = types.getDiagnosticTest('general');
  const answers = Object.fromEntries(general.map((q) => [q.id, q.correctOptionId]));
  const { result } = await grade({ answers });
  assert.equal(result.totalQuestions, general.length);
  assert.equal(result.score, 100);
});

test('answers for one test cannot be submitted as the other, and incomplete work is rejected', async () => {
  await assert.rejects(grade({ answers: answersWith(() => true) }), /trả lời đầy đủ/);
  const incomplete = answersWith(() => true);
  delete incomplete[questions[0].id];
  await assert.rejects(grade({ testId: 'grade4', answers: incomplete }), /trả lời đầy đủ/);
});

test('only known test ids pass validation', () => {
  const errors = (testId) => validateSync(plainToInstance(SubmitAssessmentDto, { answers: {}, testId }));
  assert.equal(errors(undefined).length, 0);
  assert.equal(errors('grade4').length, 0);
  assert.equal(errors('grade99').length, 1);
});

test('without AI, the plan starts from the weakest topic', async () => {
  const originalKey = process.env.DEEPSEEK_API_KEY;
  const originalUpsert = prisma.learningPlan.upsert;
  process.env.DEEPSEEK_API_KEY = '';
  prisma.learningPlan.upsert = async () => ({ id: 'plan', createdAt: new Date() });
  try {
    let missedGeometry = 0;
    const { result } = await grade({
      testId: 'grade4',
      answers: answersWith((q) => {
        if (q.topic === 'FRACTIONS') return false;
        if (q.topic === 'GEOMETRY' && missedGeometry === 0) { missedGeometry++; return false; }
        return true;
      }),
    });
    const plan = await new AIPlannerService().generateLearningPlan(
      'student', 'submission', result.proficiencyLevel, result.score, result.review,
    );
    assert.equal(plan.weeklyMilestones.length, 3);
    assert.equal(plan.weeklyMilestones[0].focusArea, 'Phân số');
    assert.equal(plan.weeklyMilestones[1].focusArea, 'Hình học và đo lường');
    assert.deepEqual(plan.areasToImprove, ['Phân số: đúng 0/3 câu', 'Hình học và đo lường: đúng 2/3 câu']);
    assert.equal(plan.strengths.length, 3);
  } finally {
    prisma.learningPlan.upsert = originalUpsert;
    if (originalKey === undefined) delete process.env.DEEPSEEK_API_KEY;
    else process.env.DEEPSEEK_API_KEY = originalKey;
  }
});
