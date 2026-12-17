import type { DiagnosticTopic, TopicResult, WeeklyMilestone } from '@kid-elearning/types';

export interface TopicPlan {
  summary: string;
  strengths: string[];
  areasToImprove: string[];
  weeklyMilestones: WeeklyMilestone[];
}

const activities: Record<DiagnosticTopic, { lessons: string[]; games: string[] }> = {
  NUMBERS: {
    lessons: ['Đọc, viết số đến lớp triệu', 'Làm tròn và so sánh số có nhiều chữ số'],
    games: ['Luyện bài trong Thư viện ôn tập'],
  },
  OPERATIONS: {
    lessons: ['Nhân, chia với số có hai chữ số', 'Tính chất giao hoán, kết hợp để tính thuận tiện'],
    games: ['Xưởng Lắp Ráp Robot', 'Rừng Phép Tính Liên Hoàn'],
  },
  FRACTIONS: {
    lessons: ['Rút gọn và quy đồng phân số', 'Cộng, trừ phân số và tìm phân số của một số'],
    games: ['Luyện bài trong Thư viện ôn tập'],
  },
  GEOMETRY: {
    lessons: ['Góc nhọn, góc tù, góc bẹt', 'Đổi đơn vị đo và tính diện tích'],
    games: ['Luyện bài trong Thư viện ôn tập'],
  },
  WORD_PROBLEMS: {
    lessons: ['Trung bình cộng và rút về đơn vị', 'Tìm hai số khi biết tổng và hiệu'],
    games: ['Đấu Trường Tổng Kết'],
  },
};

/**
 * Lộ trình dự phòng (không cần AI) cho đề có chia mảng kiến thức: mỗi tuần luyện một mảng,
 * bắt đầu từ mảng yếu nhất. `topics` phải được sắp từ yếu đến mạnh.
 */
export function createTopicPlan(score: number, topics: readonly TopicResult[]): TopicPlan {
  const weak = topics.filter((item) => item.correct < item.total);
  const strong = topics.filter((item) => item.correct === item.total);

  return {
    summary: weak.length
      ? `Bé đạt ${score}/100 điểm. Mảng cần chúng mình luyện trước nhất là ${weak[0].label.toLowerCase()}. Cú Bi sẽ đi cùng bé từng tuần nhé! 🦉`
      : `Bé đạt ${score}/100 điểm và làm đúng cả ${topics.length} mảng kiến thức. Chúng mình cùng thử những bài khó hơn nhé! 🦉`,
    strengths: strong.length
      ? strong.map((item) => `${item.label}: đúng ${item.correct}/${item.total} câu`)
      : ['Bé đã kiên trì làm hết bài khảo sát'],
    areasToImprove: weak.length
      ? weak.map((item) => `${item.label}: đúng ${item.correct}/${item.total} câu`)
      : ['Thử giải một bài bằng nhiều cách khác nhau'],
    weeklyMilestones: topics.slice(0, 3).map((item, index) => ({
      week: index + 1,
      title: `Tuần ${index + 1}: ${item.correct < item.total ? 'Chinh phục' : 'Nâng cao'} ${item.label.toLowerCase()}`,
      focusArea: item.label,
      recommendedLessons: activities[item.topic].lessons,
      recommendedGames: activities[item.topic].games,
      dailyPracticeMinutes: 15,
    })),
  };
}
