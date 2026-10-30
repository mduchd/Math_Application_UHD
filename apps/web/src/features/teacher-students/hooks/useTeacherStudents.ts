'use client';

import { useCallback, useEffect, useState } from 'react';
import { TeacherStudent } from '@kid-elearning/types';
import { getTeacherStudents } from '@/lib/api';

export function useTeacherStudents() {
  const [students, setStudents] = useState<TeacherStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try { setStudents(await getTeacherStudents()); }
    catch { setError('Chưa tải được danh sách học sinh. Thầy cô hãy thử lại nhé.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  return { students, loading, error, reload: load };
}
