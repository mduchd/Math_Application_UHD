'use client';

import { useState } from 'react';
import type { DiagnosticTestId } from '@kid-elearning/types';
import { getStoredUser, submitAssessment } from '@/lib/api';
import { useAppStore } from '@/stores/useAppStore';

export function useSubmitAssessment() {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const setPlan = useAppStore((state) => state.setPlan);

  async function save(answers: Record<string, string>, testId: DiagnosticTestId): Promise<'saved' | 'register' | 'error'> {
    const user = getStoredUser();
    if (!user || user.role !== 'STUDENT') return 'register';
    setSaving(true);
    setError('');
    try {
      const result = await submitAssessment(answers, testId);
      setPlan(result.learningPlan);
      return 'saved';
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Chưa lưu được bài. Bạn hãy thử lại nhé.');
      return 'error';
    } finally { setSaving(false); }
  }

  return { save, saving, error };
}
