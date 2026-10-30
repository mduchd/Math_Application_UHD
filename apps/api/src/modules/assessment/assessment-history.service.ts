import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AILearningPlan, AssessmentHistoryItem, AssessmentReview, WeeklyMilestone } from '@kid-elearning/types';
import { prisma } from '../../database/prisma';

type StoredPlan = {
  summary: string;
  strengths: string[];
  areasToImprove: string[];
  weeklyMilestones: WeeklyMilestone[];
  source: 'AI' | 'TEMPLATE';
};

function readPlan(value: Prisma.JsonValue): StoredPlan | null {
  if (!value || Array.isArray(value) || typeof value !== 'object') return null;
  if (typeof value.summary !== 'string' || !Array.isArray(value.strengths) ||
      !value.strengths.every((item) => typeof item === 'string') ||
      !Array.isArray(value.areasToImprove) || !value.areasToImprove.every((item) => typeof item === 'string') ||
      !Array.isArray(value.weeklyMilestones) || (value.source !== 'AI' && value.source !== 'TEMPLATE')) return null;
  return value as unknown as StoredPlan;
}

@Injectable()
export class AssessmentHistoryService {
  async getHistory(studentId: string): Promise<AssessmentHistoryItem[]> {
    const submissions = await prisma.testSubmission.findMany({
      where: { studentId },
      orderBy: { completedAt: 'desc' },
      take: 50,
      include: { learningPlan: true },
    });

    return submissions.map((submission) => {
      const stored = submission.learningPlan;
      let learningPlan: AILearningPlan | null = null;
      if (stored) {
        const plan = readPlan(stored.weeklyMilestones);
        const legacyWeeks = Array.isArray(stored.weeklyMilestones)
          ? stored.weeklyMilestones as unknown as WeeklyMilestone[] : [];
        learningPlan = {
          id: stored.id, studentId, submissionId: submission.id, level: stored.level,
          summary: plan?.summary ?? 'Kế hoạch này được lưu từ phiên bản trước; phần nhận xét chi tiết không có sẵn.',
          strengths: plan?.strengths ?? [], areasToImprove: plan?.areasToImprove ?? [],
          weeklyMilestones: plan?.weeklyMilestones ?? legacyWeeks,
          source: plan?.source ?? 'LEGACY', createdAt: stored.createdAt.toISOString(),
        };
      }
      return {
        id: submission.id, score: submission.score, proficiencyLevel: submission.proficiencyLevel,
        completedAt: submission.completedAt.toISOString(),
        review: Array.isArray(submission.questionsAndAnswers)
          ? submission.questionsAndAnswers as unknown as AssessmentReview[] : [],
        learningPlan,
      };
    });
  }
}
