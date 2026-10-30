'use client';

import { StudentList } from '@/features/teacher-students/components/StudentList';
import { useTeacherStudents } from '@/features/teacher-students/hooks/useTeacherStudents';

export default function StudentsPage() {
  const { students, loading, error, reload } = useTeacherStudents();
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white md:text-3xl">Thông tin học sinh</h1>
        <p className="mt-2 text-base font-semibold text-slate-800 dark:text-slate-100">Danh sách học sinh đã được duyệt trong các lớp của thầy cô.</p>
      </div>
      {loading ? <p role="status" className="text-base font-semibold text-slate-800 dark:text-white">Đang tải danh sách học sinh...</p> : error ? (
        <div role="alert" className="space-y-3"><p className="text-base font-bold text-slate-900 dark:text-white">{error}</p><button onClick={() => void reload()} className="min-h-11 rounded-xl bg-amber-400 px-5 font-extrabold text-amber-950">Thử lại</button></div>
      ) : <StudentList students={students} />}
    </div>
  );
}
