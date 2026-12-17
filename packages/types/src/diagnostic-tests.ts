import type { AssessmentQuestion, DiagnosticTopic } from './assessment';
import { GRADE_4_DIAGNOSTIC_QUESTIONS } from './diagnostic-grade4';
import { DIAGNOSTIC_QUESTIONS } from './diagnostic-questions';

export const DIAGNOSTIC_TEST_IDS = ['general', 'grade4'] as const;
export type DiagnosticTestId = (typeof DIAGNOSTIC_TEST_IDS)[number];

const tests: Record<DiagnosticTestId, readonly AssessmentQuestion[]> = {
  general: DIAGNOSTIC_QUESTIONS,
  grade4: GRADE_4_DIAGNOSTIC_QUESTIONS,
};

export function getDiagnosticTest(id: DiagnosticTestId): readonly AssessmentQuestion[] {
  return tests[id];
}

/** Ứng dụng lấy lớp 4 làm trọng tâm, nên học sinh chưa khai báo lớp cũng nhận đề lớp 4. */
export function diagnosticTestForGrade(grade: number | null | undefined): DiagnosticTestId {
  return grade == null || grade === 4 ? 'grade4' : 'general';
}

/** Bài làm có trả lời đủ mọi câu của một trong các đề khảo sát hiện có hay không. */
export function isCompleteDiagnostic(answers: readonly { questionId: string }[]): boolean {
  const answered = new Set(answers.map((answer) => answer.questionId));
  return DIAGNOSTIC_TEST_IDS.some((id) => tests[id].every((question) => answered.has(question.id)));
}

export const DIAGNOSTIC_TOPIC_LABELS: Record<DiagnosticTopic, string> = {
  NUMBERS: 'Số tự nhiên',
  OPERATIONS: 'Bốn phép tính',
  FRACTIONS: 'Phân số',
  GEOMETRY: 'Hình học và đo lường',
  WORD_PROBLEMS: 'Toán có lời văn',
};

export interface TopicResult {
  topic: DiagnosticTopic;
  label: string;
  correct: number;
  total: number;
}

/** Gộp kết quả theo mảng kiến thức, mảng yếu nhất đứng trước. Câu không gắn mảng được bỏ qua. */
export function summarizeTopics(
  answers: readonly { topic?: DiagnosticTopic; isCorrect: boolean }[],
): TopicResult[] {
  const results: TopicResult[] = [];
  for (const { topic, isCorrect } of answers) {
    if (!topic) continue;
    let result = results.find((item) => item.topic === topic);
    if (!result) {
      result = { topic, label: DIAGNOSTIC_TOPIC_LABELS[topic], correct: 0, total: 0 };
      results.push(result);
    }
    result.total += 1;
    if (isCorrect) result.correct += 1;
  }
  return results.sort((a, b) => a.correct / a.total - b.correct / b.total);
}
