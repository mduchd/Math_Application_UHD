import { BadRequestException, Injectable } from '@nestjs/common';
import {
  BadgeId,
  GameDifficulty,
  GamificationAward,
  GamificationSummary,
  RewardId,
  gamificationBadges,
  gamificationRewards,
  getOwlRank,
} from '@kid-elearning/types';
import { prisma, type Prisma } from '../../database/prisma';

interface ProfileSnapshot {
  experience: number;
  stars: number;
  currentStreak: number;
  longestStreak: number;
  badges: Array<{ badgeId: string }>;
  rewards: Array<{ rewardId: string }>;
}

interface GameGateRewardInput {
  difficulty: GameDifficulty;
  missedIndexes: number[];
  completedMap: boolean;
}

const rewardByDifficulty: Record<GameDifficulty, { experience: number; stars: number }> = {
  BASIC: { experience: 20, stars: 5 },
  APPLIED: { experience: 30, stars: 7 },
  ADVANCED: { experience: 45, stars: 10 },
};

function activityDay(date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function previousDay(day: string): string {
  const date = new Date(`${day}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

function isBadgeId(value: string): value is BadgeId {
  return gamificationBadges.some((badge) => badge.id === value);
}

function isRewardId(value: string): value is RewardId {
  return gamificationRewards.some((reward) => reward.id === value);
}

@Injectable()
export class GamificationService {
  async getSummary(userId: string): Promise<GamificationSummary> {
    const profile = await prisma.gamificationProfile.upsert({
      where: { userId },
      create: { userId },
      update: {},
      include: { badges: true, rewards: true },
    });
    return this.toSummary(profile);
  }

  async rewardCompletedGate(
    userId: string,
    input: GameGateRewardInput,
  ): Promise<GamificationAward> {
    return prisma.$transaction((tx) => this.rewardCompletedGateInTransaction(tx, userId, input));
  }

  async rewardCompletedGateInTransaction(
    tx: Prisma.TransactionClient,
    userId: string,
    input: GameGateRewardInput,
  ): Promise<GamificationAward> {
    const baseReward = rewardByDifficulty[input.difficulty];
    const flawless = input.missedIndexes.length === 0;
    const awardedExperience = baseReward.experience + (flawless ? 10 : 0);
    const awardedStars = baseReward.stars + (flawless ? 3 : 0);
    const today = activityDay();

    const current = await tx.gamificationProfile.upsert({
      where: { userId },
      create: { userId },
      update: {},
      include: { badges: true, rewards: true },
    });
    const currentStreak =
      current.lastActiveDay === today
        ? current.currentStreak
        : current.lastActiveDay === previousDay(today)
          ? current.currentStreak + 1
          : 1;
    const next = await tx.gamificationProfile.update({
      where: { userId },
      data: {
        experience: { increment: awardedExperience },
        stars: { increment: awardedStars },
        currentStreak,
        longestStreak: Math.max(current.longestStreak, currentStreak),
        lastActiveDay: today,
      },
      include: { badges: true, rewards: true },
    });

    const badgeIds: BadgeId[] = ['first-gate'];
    if (flawless) badgeIds.push('perfect-gate');
    if (input.completedMap) badgeIds.push('pathfinder');
    if (next.currentStreak >= 3) badgeIds.push('three-day-streak');
    if (next.stars >= 100) badgeIds.push('star-collector');
    const owned = new Set(next.badges.map((badge) => badge.badgeId));
    const earnedBadgeIds = badgeIds.filter((id) => !owned.has(id));
    if (earnedBadgeIds.length > 0) {
      await tx.userBadge.createMany({
        data: earnedBadgeIds.map((badgeId) => ({ profileId: next.id, badgeId })),
        skipDuplicates: true,
      });
    }

    return { experience: awardedExperience, stars: awardedStars, earnedBadgeIds };
  }

  async claimReward(userId: string, rewardId: string): Promise<GamificationSummary> {
    const reward = gamificationRewards.find((item) => item.id === rewardId);
    if (!reward) throw new BadRequestException('Phần thưởng này chưa sẵn sàng.');

    return prisma.$transaction(async (tx) => {
      const profile = await tx.gamificationProfile.upsert({
        where: { userId },
        create: { userId },
        update: {},
        include: { badges: true, rewards: true },
      });
      if (profile.rewards.some((item) => item.rewardId === reward.id)) {
        throw new BadRequestException('Bạn đã nhận phần thưởng này rồi.');
      }
      if (profile.stars < reward.cost) {
        throw new BadRequestException(
          `Bạn cần thêm ${reward.cost - profile.stars} sao để nhận phần thưởng này.`,
        );
      }
      // Hai lần kiểm tra ở trên chỉ để báo lỗi dễ hiểu. Điều kiện thật nằm trong câu ghi,
      // vì một request khác có thể vừa tiêu sao hoặc vừa nhận chính phần thưởng này.
      const spent = await tx.gamificationProfile.updateMany({
        where: { id: profile.id, stars: { gte: reward.cost } },
        data: { stars: { decrement: reward.cost } },
      });
      if (spent.count !== 1) {
        throw new BadRequestException('Bạn chưa đủ sao để nhận phần thưởng này.');
      }
      const claimed = await tx.userReward.createMany({
        data: [{ profileId: profile.id, rewardId: reward.id }],
        skipDuplicates: true,
      });
      if (claimed.count !== 1) {
        // Ném lỗi trong transaction nên số sao vừa trừ cũng được hoàn lại.
        throw new BadRequestException('Bạn đã nhận phần thưởng này rồi.');
      }
      const updated = await tx.gamificationProfile.findUniqueOrThrow({
        where: { id: profile.id },
        include: { badges: true, rewards: true },
      });
      return this.toSummary(updated);
    });
  }

  private toSummary(profile: ProfileSnapshot): GamificationSummary {
    return {
      experience: profile.experience,
      stars: profile.stars,
      currentStreak: profile.currentStreak,
      longestStreak: profile.longestStreak,
      rank: getOwlRank(profile.experience),
      badges: profile.badges.map((badge) => badge.badgeId).filter(isBadgeId),
      claimedRewards: profile.rewards.map((reward) => reward.rewardId).filter(isRewardId),
    };
  }
}
