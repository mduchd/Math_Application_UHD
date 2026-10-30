import { ProficiencyLevel } from './assessment';
import { GameAttempt, GameProgress } from './games';

export interface TeacherStudent {
  studentId: string;
  name: string;
  avatar?: string;
  classroomId: string;
  classroomName: string;
  latestAssessment: { score: number; proficiencyLevel: ProficiencyLevel; completedAt: string } | null;
  gameProgress: GameProgress[];
  latestGameAttempt: GameAttempt | null;
}
