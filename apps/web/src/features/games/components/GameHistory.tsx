import { GameAttempt, GameMap, getGameGate } from '@kid-elearning/types';

const levels = { BASIC: 'Cơ bản', APPLIED: 'Vận dụng', ADVANCED: 'Vận dụng cao' };
export function GameHistory({ map, history }: { map: GameMap; history: GameAttempt[] }) {
  const attempts = history.filter((item) => item.mapId === map.id);
  if (!attempts.length) return null;
  return <section className="space-y-3"><h2 className="text-xl font-black text-slate-900 dark:text-white">Các lượt đã chơi</h2><p className="text-sm font-semibold text-slate-800 dark:text-white">Điểm tính theo số câu đúng ngay lần đầu.</p>{attempts.map((attempt) => {
    const gate = getGameGate(map.id, attempt.gateId, attempt.difficulty);
    return <details key={attempt.id} className="rounded-2xl border-2 border-slate-200 bg-white p-4"><summary className="min-h-11 cursor-pointer text-sm font-extrabold text-slate-900">Cửa {attempt.gateId} · {levels[attempt.difficulty]} · {3 - attempt.missedIndexes.length}/3 câu đúng lần đầu · {new Date(attempt.completedAt).toLocaleDateString('vi-VN')}</summary>{attempt.missedIndexes.length ? <ul className="space-y-3">{attempt.missedIndexes.map((index) => gate?.questions[index] && <li key={index} className="text-sm font-semibold text-slate-900"><p>{gate.questions[index].prompt}</p><p>{gate.questions[index].explanation}</p></li>)}</ul> : <p className="text-sm font-semibold text-slate-800">Bạn đã trả lời đúng tất cả câu ngay lần đầu.</p>}</details>;
  })}</section>;
}
