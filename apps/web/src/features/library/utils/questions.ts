import { LibraryItem, LibraryQuestion } from '@kid-elearning/types';

export function getQuestions(item: LibraryItem): LibraryQuestion[] {
  const questions = item.content.questions;
  if (!Array.isArray(questions)) return [];
  return questions.filter((question): question is LibraryQuestion => {
    if (!question || typeof question !== 'object') return false;
    const value = question as Record<string, unknown>;
    return typeof value.prompt === 'string' && typeof value.explanation === 'string' &&
      Array.isArray(value.options) && value.options.length >= 2 && value.options.every((option: unknown) => typeof option === 'string') &&
      typeof value.correctIndex === 'number' && Number.isInteger(value.correctIndex) && value.correctIndex >= 0 && value.correctIndex < value.options.length;
  });
}
