import Link from 'next/link';
import { TeacherStudent, findGameMap } from '@kid-elearning/types';

const levelNames = { BASIC: 'Cơ bản', APPLIED: 'Vận dụng', ADVANCED: 'Vận dụng cao' };

export function StudentList({ students }: { students: TeacherStudent[] }) {
  if (!students.length) return <p className="rounded-2xl border-2 border-slate-200 bg-white p-6 text-base font-semibold text-slate-800">Chưa có học sinh được duyệt vào lớp. <Link className="font-extrabold text-emerald-800 underline" href="/classes">Xem lớp học</Link></p>;
  return (
    <section className="rounded-2xl border-2 border-slate-200 bg-white">
      <p className="border-b border-slate-200 p-4 text-sm font-bold text-slate-800">Số lượt tham gia lớp: {students.length}</p>
      <ul className="divide-y divide-slate-200">
        {students.map((student) => (
          <li key={`${student.classroomId}-${student.studentId}`} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <p className="break-words text-base font-extrabold text-slate-900">{student.name}</p>
              <p className="break-words text-sm font-semibold text-slate-800">{student.classroomName}</p>
              <p className="mt-1 text-sm font-semibold text-slate-800">{student.gameProgress?.length ? student.gameProgress.map((progress) => `${findGameMap(progress.mapId)?.title ?? progress.mapId}: ${progress.completedGate}/5 cửa`).join(' · ') : 'Chưa hoàn thành cửa trò chơi'}</p>
              {student.latestGameAttempt && <p className="mt-1 text-sm font-semibold text-slate-800">Lượt gần nhất: {findGameMap(student.latestGameAttempt.mapId)?.title}, cửa {student.latestGameAttempt.gateId}, đúng lần đầu {3 - student.latestGameAttempt.missedIndexes.length}/3 câu</p>}
            </div>
            <p className="text-sm font-bold text-slate-800">
              {student.latestAssessment ? `${levelNames[student.latestAssessment.proficiencyLevel]} · ${student.latestAssessment.score}/100 điểm` : 'Chưa làm khảo sát'}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
