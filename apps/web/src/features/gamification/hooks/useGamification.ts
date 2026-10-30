'use client';

import { useCallback, useEffect, useState } from 'react';
import type { GamificationSummary, RewardId } from '@kid-elearning/types';
import { claimGamificationReward, getGamificationSummary } from '@/lib/api';
import { useAppStore } from '@/stores/useAppStore';

export function useGamification() {
  const [summary, setSummary] = useState<GamificationSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [claimingRewardId, setClaimingRewardId] = useState<RewardId | null>(null);
  const setStars = useAppStore((state) => state.setStars);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const next = await getGamificationSummary();
      setSummary(next);
      setStars(next.stars);
    } catch {
      setError('Chưa tải được hành trình Cú Bi. Bạn hãy thử lại nhé.');
    } finally {
      setLoading(false);
    }
  }, [setStars]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const claimReward = useCallback(
    async (rewardId: RewardId) => {
      setClaimingRewardId(rewardId);
      setError('');
      try {
        const next = await claimGamificationReward(rewardId);
        setSummary(next);
        setStars(next.stars);
      } catch (claimError) {
        setError(
          claimError instanceof Error
            ? claimError.message
            : 'Chưa nhận được phần thưởng. Bạn hãy thử lại nhé.',
        );
      } finally {
        setClaimingRewardId(null);
      }
    },
    [setStars],
  );

  return { summary, loading, error, claimingRewardId, refresh, claimReward };
}
