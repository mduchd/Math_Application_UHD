export type OwlRankId = 'owlet' | 'curious' | 'confident' | 'wise' | 'guide';
export type BadgeId =
  'first-gate' | 'perfect-gate' | 'pathfinder' | 'three-day-streak' | 'star-collector';
export type RewardId = 'scholar-cap' | 'night-sky' | 'golden-cloak';

export interface OwlRank {
  id: OwlRankId;
  name: string;
  minimumExperience: number;
  nextExperience?: number;
  description: string;
}

export interface GamificationBadge {
  id: BadgeId;
  name: string;
  description: string;
}

export interface GamificationReward {
  id: RewardId;
  name: string;
  description: string;
  cost: number;
}

export interface GamificationSummary {
  experience: number;
  stars: number;
  currentStreak: number;
  longestStreak: number;
  rank: OwlRank;
  badges: BadgeId[];
  claimedRewards: RewardId[];
}

export interface GamificationAward {
  experience: number;
  stars: number;
  earnedBadgeIds: BadgeId[];
}

export interface GameCompletionResult {
  progress: import('./games').GameProgress;
  award: GamificationAward | null;
}

export const owlRanks: readonly OwlRank[] = [
  {
    id: 'owlet',
    name: 'Cú Non',
    minimumExperience: 0,
    nextExperience: 100,
    description: 'Bắt đầu chuyến phiêu lưu cùng Cú Vàng.',
  },
  {
    id: 'curious',
    name: 'Cú Ham Học',
    minimumExperience: 100,
    nextExperience: 300,
    description: 'Biết hỏi và sẵn sàng thử sức mỗi ngày.',
  },
  {
    id: 'confident',
    name: 'Cú Tự Tin',
    minimumExperience: 300,
    nextExperience: 600,
    description: 'Giải Toán vững vàng với những bước tính rõ ràng.',
  },
  {
    id: 'wise',
    name: 'Cú Thông Thái',
    minimumExperience: 600,
    nextExperience: 1000,
    description: 'Kết nối kiến thức để vượt thử thách khó hơn.',
  },
  {
    id: 'guide',
    name: 'Cú Dẫn Đường',
    minimumExperience: 1000,
    description: 'Sẵn sàng dẫn cả hành trình học tập thật xa.',
  },
];

export const gamificationBadges: readonly GamificationBadge[] = [
  { id: 'first-gate', name: 'Mở cánh cổng đầu tiên', description: 'Hoàn thành cửa chơi đầu tiên.' },
  {
    id: 'perfect-gate',
    name: 'Tính thật chuẩn',
    description: 'Hoàn thành một cửa chơi không sai câu nào.',
  },
  { id: 'pathfinder', name: 'Người mở đường', description: 'Vượt trọn 5 cửa của một vùng đất.' },
  { id: 'three-day-streak', name: 'Bạn học đều đặn', description: 'Học liên tiếp 3 ngày.' },
  { id: 'star-collector', name: 'Túi sao lấp lánh', description: 'Tích lũy 100 sao.' },
];

export const gamificationRewards: readonly GamificationReward[] = [
  {
    id: 'scholar-cap',
    name: 'Mũ học giả',
    description: 'Phụ kiện dành cho Cú Vàng ham học.',
    cost: 40,
  },
  {
    id: 'night-sky',
    name: 'Nền trời đêm',
    description: 'Nền hồ sơ dịu mắt cho hành trình buổi tối.',
    cost: 80,
  },
  {
    id: 'golden-cloak',
    name: 'Áo choàng vàng',
    description: 'Phần thưởng cho những bạn kiên trì tích sao.',
    cost: 140,
  },
];

export function getOwlRank(experience: number): OwlRank {
  let rank = owlRanks[0];
  for (const candidate of owlRanks) {
    if (experience >= candidate.minimumExperience) rank = candidate;
  }
  return rank;
}
