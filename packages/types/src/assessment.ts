export type ProficiencyLevel = 'BASIC' | 'APPLIED' | 'ADVANCED';

export type DiagnosticTopic = 'NUMBERS' | 'OPERATIONS' | 'FRACTIONS' | 'GEOMETRY' | 'WORD_PROBLEMS';

export interface QuizOption {
  id: string;
  text: string;
  image?: string;
}

export interface AssessmentQuestion {
  id: string;
  questionText: string;
  audioPrompt?: string; // URL or text for text-to-speech
  image?: string;
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
  difficulty: ProficiencyLevel;
  topic?: DiagnosticTopic;
}

export interface StudentAnswer {
  questionId: string;
  selectedOptionId: string;
  isCorrect: boolean;
}

export interface AssessmentSubmission {
  id: string;
  studentId: string;
  totalQuestions: number;
  correctAnswersCount: number;
  score: number; // 0 - 100
  proficiencyLevel: ProficiencyLevel;
  answers: StudentAnswer[];
  questionsReview: AssessmentQuestion[];
  completedAt: string;
}

export interface WeeklyMilestone {
  week: number;
  title: string;
  focusArea: string;
  recommendedLessons: string[];
  recommendedGames: string[];
  dailyPracticeMinutes: number;
}

export interface AILearningPlan {
  id: string;
  studentId: string;
  submissionId: string;
  level: ProficiencyLevel;
  summary: string;
  strengths: string[];
  areasToImprove: string[];
  weeklyMilestones: WeeklyMilestone[];
  createdAt: string;
  source?: 'AI' | 'TEMPLATE' | 'LEGACY';
}

export interface AssessmentReview {
  questionId: string;
  topic?: DiagnosticTopic;
  questionText: string;
  selectedOptionId?: string;
  selectedOptionText?: string;
  correctOptionId: string;
  correctOptionText?: string;
  isCorrect: boolean;
  explanation: string;
}

export interface AssessmentHistoryItem {
  id: string;
  score: number;
  proficiencyLevel: ProficiencyLevel;
  completedAt: string;
  review: AssessmentReview[];
  learningPlan: AILearningPlan | null;
}
