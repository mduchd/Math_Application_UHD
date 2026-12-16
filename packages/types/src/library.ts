import { UserRole } from './user';

export const MATH_LIBRARY_SUBJECT = 'Toán học';
export const MATH_LIBRARY_SUBJECTS = [MATH_LIBRARY_SUBJECT, 'Toán'];

export type VisibilityState = 'PUBLIC' | 'PRIVATE';
export type LibraryItemType = 'EXERCISE' | 'QUIZ' | 'FLASHCARD';

export interface LibraryQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LibraryItem {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  title: string;
  subject: string;
  visibility: VisibilityState; // Public or Private (HS or GV can choose)
  itemType: LibraryItemType;
  questionsCount: number;
  content: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLibraryItemDto {
  title: string;
  subject: string;
  visibility: VisibilityState;
  itemType: LibraryItemType;
  content: Record<string, unknown>;
}
