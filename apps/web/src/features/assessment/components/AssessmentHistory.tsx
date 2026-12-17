import { AssessmentHistoryItem } from '@kid-elearning/types';
import { MathText } from './MathText';

export function AssessmentHistory({ history }: { history: AssessmentHistoryItem[] }) {
  if (!history.length) return null;
  return (
    <section className="space-y-4" aria-labelledby="assessment-history-title">
      <h2 id="assessment-history-title" className="text-xl font-black text-slate-900 dark:text-white">Bài khảo sát đã làm</h2>
      {history.map((item) => (
        <details key={item.id} className="rounded-2xl border-2 border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
          <summary className="cursor-pointer py-2 text-base font-extrabold text-slate-900 dark:text-white">
            {new Date(item.completedAt).toLocaleDateString('vi-VN')} · {item.score}/100 điểm · Xem đáp án
          </summary>
          <ol className="mt-4 space-y-4">
            {item.review.map((answer) => (
              <li key={answer.questionId} className="space-y-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
                <p className="font-extrabold"><MathText text={answer.questionText} /></p>
                <p>Bạn chọn: <MathText text={answer.selectedOptionText ?? answer.selectedOptionId ?? 'Chưa chọn'} /></p>
                <p>Đáp án đúng: <MathText text={answer.correctOptionText ?? answer.correctOptionId} /></p>
                <p><MathText text={answer.explanation} /></p>
              </li>
            ))}
          </ol>
        </details>
      ))}
    </section>
  );
}
