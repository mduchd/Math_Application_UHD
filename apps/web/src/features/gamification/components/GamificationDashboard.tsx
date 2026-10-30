import type { GamificationSummary, RewardId } from '@kid-elearning/types';
import { gamificationBadges, gamificationRewards } from '@kid-elearning/types';
import { KidAwardIcon, KidCrownIcon, KidFlameIcon, KidStarIcon } from '@/components/kid/icons';

interface GamificationDashboardProps {
  summary: GamificationSummary | null;
  loading: boolean;
  error: string;
  claimingRewardId: RewardId | null;
  onRetry: () => void;
  onClaimReward: (rewardId: RewardId) => void;
}

export function GamificationDashboard({
  summary,
  loading,
  error,
  claimingRewardId,
  onRetry,
  onClaimReward,
}: GamificationDashboardProps) {
  if (loading && !summary)
    return (
      <section
        aria-busy="true"
        className="min-h-36 rounded-3xl border-2 border-amber-200 bg-amber-50 p-5 text-base font-bold text-amber-950"
      >
        Cú Bi đang chuẩn bị hành trình của bạn...
      </section>
    );
  if (!summary)
    return (
      <section
        role="alert"
        className="space-y-3 rounded-3xl border-2 border-rose-200 bg-rose-50 p-5 text-base font-bold text-rose-950"
      >
        <p>{error || 'Chưa tải được hành trình Cú Bi.'}</p>
        <button
          onClick={onRetry}
          className="min-h-11 rounded-xl bg-amber-400 px-5 py-2 text-sm font-extrabold text-amber-950"
        >
          Tải lại
        </button>
      </section>
    );

  const nextExperience = summary.rank.nextExperience;
  const progress = nextExperience
    ? Math.min(
        100,
        Math.round(
          ((summary.experience - summary.rank.minimumExperience) /
            (nextExperience - summary.rank.minimumExperience)) *
            100,
        ),
      )
    : 100;

  return (
    <section className="space-y-4" aria-label="Hành trình Cú Bi">
      <div className="grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
        <article className="rounded-3xl border-2 border-amber-300 bg-amber-50 p-5 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-amber-950">
                Cấp Cú Bi: {summary.rank.name}
              </h2>
              <p className="mt-1 text-sm font-semibold text-amber-950">
                {summary.rank.description}
              </p>
            </div>
            <KidCrownIcon aria-hidden="true" className="size-8 shrink-0 text-amber-950" />
          </div>
          <div
            className="mt-4 h-3 overflow-hidden rounded-full bg-amber-200"
            aria-label={`${progress}% tới cấp tiếp theo`}
          >
            <div
              className="h-full rounded-full bg-amber-500 transition-[width]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-2 text-sm font-extrabold text-amber-950">
            {nextExperience
              ? `${summary.experience}/${nextExperience} điểm Cú Bi`
              : `${summary.experience} điểm Cú Bi — cấp cao nhất`}
          </p>
        </article>

        <article className="grid grid-cols-2 gap-3 rounded-3xl border-2 border-sky-200 bg-white p-5 shadow-sm">
          <div>
            <div className="flex items-center gap-2 text-slate-900">
              <KidStarIcon aria-hidden="true" className="size-6" />
              <span className="text-sm font-extrabold">Sao đang có</span>
            </div>
            <p className="mt-2 text-2xl font-black text-slate-900">{summary.stars}</p>
          </div>
          <div>
            <div className="flex items-center gap-2 text-slate-900">
              <KidFlameIcon aria-hidden="true" className="size-6" />
              <span className="text-sm font-extrabold">Học liên tiếp</span>
            </div>
            <p className="mt-2 text-2xl font-black text-slate-900">{summary.currentStreak} ngày</p>
          </div>
        </article>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-3xl border-2 border-slate-200 bg-white p-5">
          <h2 className="text-xl font-black text-slate-900">Huy hiệu của bạn</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {gamificationBadges.map((badge) => {
              const earned = summary.badges.includes(badge.id);
              return (
                <li
                  key={badge.id}
                  className={`rounded-2xl border-2 p-3 ${earned ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 bg-slate-50'}`}
                >
                  <div className="flex items-center gap-2">
                    <KidAwardIcon
                      aria-hidden="true"
                      className={`size-6 ${earned ? 'text-emerald-900' : 'text-slate-500'}`}
                    />
                    <p className="text-sm font-extrabold text-slate-900">{badge.name}</p>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {earned ? badge.description : 'Hoàn thành thử thách để mở huy hiệu này.'}
                  </p>
                </li>
              );
            })}
          </ul>
        </article>

        <article className="rounded-3xl border-2 border-slate-200 bg-white p-5">
          <h2 className="text-xl font-black text-slate-900">Đổi sao lấy phần thưởng</h2>
          <ul className="mt-4 space-y-3">
            {gamificationRewards.map((reward) => {
              const claimed = summary.claimedRewards.includes(reward.id);
              const canClaim = !claimed && summary.stars >= reward.cost;
              return (
                <li
                  key={reward.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-amber-200 bg-amber-50 p-3"
                >
                  <div>
                    <p className="text-sm font-extrabold text-amber-950">{reward.name}</p>
                    <p className="mt-1 text-sm font-semibold text-amber-950">
                      {reward.description} · {reward.cost} sao
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!canClaim || claimingRewardId === reward.id}
                    onClick={() => onClaimReward(reward.id)}
                    className="min-h-11 rounded-xl bg-amber-400 px-4 py-2 text-sm font-extrabold text-amber-950 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-600"
                  >
                    {claimed
                      ? 'Đã nhận'
                      : claimingRewardId === reward.id
                        ? 'Đang nhận...'
                        : canClaim
                          ? 'Nhận ngay'
                          : 'Chưa đủ sao'}
                  </button>
                </li>
              );
            })}
          </ul>
        </article>
      </div>
      {error && (
        <p role="alert" className="text-sm font-bold text-rose-800">
          {error}
        </p>
      )}
    </section>
  );
}
