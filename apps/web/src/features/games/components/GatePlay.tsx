import { GameGate, GameMap } from '@kid-elearning/types';
import { Challenge } from './Challenge';

type Status = 'waiting' | 'wrong' | 'correct' | 'saving' | 'save-error' | 'complete';
interface Props {
  map: GameMap; gate: GameGate; questionIndex: number; status: Status; showHint: boolean;
  onAnswer: (value: string) => void; onHint: () => void; onNext: () => void; onSave: () => void; onBack: () => void;
}
const secondary = 'min-h-11 rounded-xl border-2 border-slate-300 bg-white px-4 py-2 text-sm font-extrabold text-slate-900 hover:bg-slate-50';
const primary = 'min-h-11 rounded-xl bg-amber-400 px-5 py-2 text-sm font-extrabold text-amber-950';

export function GatePlay({ map, gate, questionIndex, status, showHint, onAnswer, onHint, onNext, onSave, onBack }: Props) {
  const question = gate.questions[questionIndex];
  return <section className="space-y-4 rounded-3xl border-2 border-sky-200 bg-white p-5 sm:p-7" aria-labelledby="game-question"><p className="text-sm font-bold text-slate-800">Cửa {gate.id} · Thử thách {questionIndex + 1}/{gate.questions.length}</p><h2 id="game-question" className="break-words text-xl font-black text-slate-900 sm:text-2xl">{question.prompt}</h2><p className="text-sm font-semibold text-slate-800">{question.instruction}</p><Challenge key={`${map.id}-${gate.id}-${questionIndex}`} map={map} question={question} disabled={status !== 'waiting' && status !== 'wrong'} onAnswer={onAnswer}/>{status === 'wrong' && <p role="status" className="text-sm font-bold text-slate-900">Chưa đúng rồi. Bạn thử lại nhé!</p>}{status === 'correct' && <p role="status" className="text-sm font-bold text-emerald-900">Đúng rồi! {question.explanation}</p>}{showHint && <p className="rounded-xl bg-amber-50 p-3 text-sm font-semibold text-slate-900">Gợi ý: {question.hint}</p>}{status === 'saving' && <p role="status" className="text-sm font-bold text-slate-900">Đang lưu tiến độ...</p>}{status === 'save-error' && <p role="alert" className="text-sm font-bold text-rose-900">Chưa lưu được tiến độ. Bạn hãy thử lại nhé.</p>}<div className="flex flex-wrap gap-3"><button onClick={onHint} aria-expanded={showHint} className={secondary}>{showHint ? 'Ẩn gợi ý' : 'Xem gợi ý'}</button>{status === 'correct' && <button onClick={onNext} className={primary}>{questionIndex + 1 === gate.questions.length ? 'Hoàn thành cửa' : 'Tiếp tục'}</button>}{status === 'save-error' && <button onClick={onSave} className={primary}>Lưu lại</button>}<button onClick={onBack} className={secondary}>Chọn cửa khác</button></div></section>;
}
