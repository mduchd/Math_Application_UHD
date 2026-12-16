import { useEffect, useRef, type ReactNode } from 'react';
import type { GameGate } from '@kid-elearning/types';
import { KidChevronLeftIcon } from '@/components/kid/icons';
import type { GameGateStatus } from '../../types';
import { CloudBridgeChoices } from './CloudBridgeChoices';
import { CloudBridgeScene } from './CloudBridgeScene';
import styles from './CloudBridge.module.css';

interface CloudBridgeGateProps {
  gate: GameGate;
  questionIndex: number;
  solvedQuestions: number;
  status: GameGateStatus;
  showHint: boolean;
  completion: ReactNode;
  onAnswer: (answer: string) => void;
  onHint: () => void;
  onNext: () => void;
  onSave: () => void;
  onBack: () => void;
}

const button =
  'min-h-11 rounded-xl px-4 py-2 text-sm font-extrabold motion-safe:transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-800';

export function CloudBridgeGate({
  gate,
  questionIndex,
  solvedQuestions,
  status,
  showHint,
  completion,
  onAnswer,
  onHint,
  onNext,
  onSave,
  onBack,
}: CloudBridgeGateProps) {
  const question = gate.questions[questionIndex];
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const total = gate.questions.length;
  const finished = status === 'complete';
  const solved = solvedQuestions > questionIndex;

  useEffect(() => {
    if (status === 'correct') nextButton.current?.focus({ preventScroll: true });
    if (status === 'waiting' && questionIndex > 0)
      questionHeading.current?.focus({ preventScroll: true });
  }, [status, questionIndex]);

  return (
    <section className="mx-auto max-w-4xl space-y-4 pb-6" aria-labelledby="cloud-bridge-title">
      <button
        type="button"
        onClick={onBack}
        className={`${button} inline-flex items-center gap-2 border-2 border-slate-200 bg-white text-slate-900 hover:bg-sky-50`}
      >
        <KidChevronLeftIcon className="size-5" aria-hidden="true" strokeWidth={2.25} />
        Chọn cửa khác
      </button>
      <header className="space-y-1">
        <h1
          id="cloud-bridge-title"
          className="text-3xl font-black leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl"
        >
          Xây cầu cùng Cú Bi
        </h1>
        <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
          Cửa {gate.id} · Đã lắp {solvedQuestions}/{total} nhịp cầu
        </p>
      </header>

      <CloudBridgeScene builtPlanks={solvedQuestions} totalPlanks={total}>
        {!finished && (
          <>
            <div className={styles.question}>
              <h2 ref={questionHeading} tabIndex={-1} className="font-black text-slate-900">
                {question.prompt}
              </h2>
            </div>
            <CloudBridgeChoices
              key={questionIndex}
              question={question}
              solved={solved}
              wrong={status === 'wrong'}
              onAnswer={onAnswer}
            />
          </>
        )}
      </CloudBridgeScene>

      {finished ? (
        completion
      ) : (
        <div className="space-y-3 rounded-2xl border-2 border-sky-200 bg-sky-50 p-3 text-slate-900 sm:p-4">
          <div className={styles.feedback} role="status">
            {status === 'waiting' && <p>Chọn miếng ván có kết quả đúng để nối cầu.</p>}
            {status === 'wrong' && <p>Miếng ván này chưa khớp. Bạn thử miếng khác nhé!</p>}
            {status === 'correct' && <p>Khớp rồi! {question.explanation}</p>}
            {status === 'saving' && <p>Cú Bi đã qua cầu! Đang lưu tiến độ…</p>}
            {status === 'save-error' && <p>Chưa lưu được tiến độ. Bạn hãy thử lại nhé.</p>}
          </div>
          {showHint && (
            <p
              id="cloud-bridge-hint"
              className="rounded-xl bg-amber-100 p-3 text-sm font-bold text-amber-950"
            >
              Gợi ý {question.hint}
            </p>
          )}
          <div className={`${styles.actions} flex flex-wrap items-center justify-between gap-2.5`}>
            <button
              type="button"
              className={`${button} border-2 border-slate-200 bg-white text-slate-900 hover:bg-sky-50`}
              onClick={onHint}
              aria-expanded={showHint}
              aria-controls={showHint ? 'cloud-bridge-hint' : undefined}
            >
              {showHint ? 'Ẩn gợi ý' : 'Xem gợi ý'}
            </button>
            {status === 'correct' && (
              <button
                ref={nextButton}
                type="button"
                className={`${button} bg-amber-300 text-amber-950 hover:bg-amber-400`}
                onClick={onNext}
              >
                {solvedQuestions === total ? 'Hoàn thành cửa' : 'Nhịp tiếp theo'}
              </button>
            )}
            {status === 'save-error' && (
              <button
                type="button"
                className={`${button} bg-amber-300 text-amber-950 hover:bg-amber-400`}
                onClick={onSave}
              >
                Lưu lại
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
