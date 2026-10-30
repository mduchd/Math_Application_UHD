import { GameGate, GamificationAward, gamificationBadges } from '@kid-elearning/types';

export function GateComplete({
  gate,
  mistakes,
  award,
  onBack,
  onReplay,
}: {
  gate: GameGate;
  mistakes: number[];
  award: GamificationAward | null;
  onBack: () => void;
  onReplay: () => void;
}) {
  return (
    <section className="space-y-4 rounded-3xl border-2 border-emerald-200 bg-white p-5">
      <h2 className="text-xl font-black text-slate-900">Bạn đã hoàn thành cửa {gate.id}!</h2>
      <p className="text-base font-semibold text-slate-800">Tiến độ đã được lưu vào tài khoản.</p>
      {award && (
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4">
          <p className="text-base font-black text-amber-950">Cú Bi trao phần thưởng cho bạn</p>
          <p className="mt-1 text-sm font-extrabold text-amber-950">
            +{award.experience} điểm Cú Bi · +{award.stars} sao
          </p>
          {award.earnedBadgeIds.length > 0 && (
            <p className="mt-2 text-sm font-bold text-amber-950">
              Huy hiệu mới:{' '}
              {award.earnedBadgeIds
                .map((id) => gamificationBadges.find((badge) => badge.id === id)?.name)
                .filter(Boolean)
                .join(', ')}
            </p>
          )}
        </div>
      )}
      {mistakes.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-extrabold text-slate-900">
            Cùng xem lại những câu bạn đã thử lại:
          </p>
          {mistakes.map((index) => (
            <p key={index} className="text-sm font-semibold text-slate-800">
              {gate.questions[index].prompt} — {gate.questions[index].explanation}
            </p>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={onBack}
          className="min-h-11 rounded-xl bg-amber-400 px-5 py-2 text-sm font-extrabold text-amber-950"
        >
          Chọn cửa tiếp theo
        </button>
        <button
          onClick={onReplay}
          className="min-h-11 rounded-xl border-2 border-slate-300 bg-white px-4 py-2 text-sm font-extrabold text-slate-900"
        >
          Chơi lại
        </button>
      </div>
    </section>
  );
}
