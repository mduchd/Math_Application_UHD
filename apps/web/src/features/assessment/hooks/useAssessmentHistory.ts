'use client';

import { useCallback, useEffect, useState } from 'react';
import { AssessmentHistoryItem } from '@kid-elearning/types';
import { getAssessmentHistory } from '@/lib/api';

export function useAssessmentHistory() {
  const [history, setHistory] = useState<AssessmentHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try { setHistory(await getAssessmentHistory()); }
    catch { setError('Chưa tải được kết quả. Bạn hãy thử lại nhé.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  return { history, loading, error, reload: load };
}
