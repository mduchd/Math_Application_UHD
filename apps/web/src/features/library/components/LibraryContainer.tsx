'use client';

import { useCallback, useState } from 'react';
import { LibraryItem } from '@kid-elearning/types';
import { MotionDialog } from '@/components/motion/MotionDialog';
import { useAppStore } from '@/stores/useAppStore';
import { useLibrary } from '../hooks/useLibrary';
import { ExerciseEditor } from './ExerciseEditor';
import { ExercisePlayer } from './ExercisePlayer';

export function LibraryContainer() {
  const { items, loading, saving, error, load, save, toggle } = useLibrary();
  const user = useAppStore((state) => state.currentUser);
  const [filter, setFilter] = useState<'ALL' | 'MINE' | 'PUBLIC'>('ALL');
  const [editing, setEditing] = useState<LibraryItem | 'new' | null>(null);
  const [playing, setPlaying] = useState<LibraryItem | null>(null);
  const closeEditor = useCallback(() => setEditing(null), []);
  const closePlayer = useCallback(() => setPlaying(null), []);
  const shown = items.filter((item) => filter === 'ALL' || (filter === 'MINE' ? item.authorId === user?.id : item.visibility === 'PUBLIC'));
  const button = 'min-h-11 rounded-xl border-2 border-slate-300 px-4 py-2 text-sm font-extrabold text-slate-900 hover:bg-slate-100';

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row">
        <div><h1 className="text-2xl font-black text-slate-900 dark:text-white md:text-3xl">Thư viện bài tập</h1><p className="mt-2 text-base font-semibold text-slate-800 dark:text-slate-100">Tạo bài ôn tập, luyện lại và chia sẻ với mọi người nhé.</p></div>
        <button onClick={() => setEditing('new')} className="min-h-11 shrink-0 rounded-xl bg-amber-400 px-5 py-2 text-sm font-extrabold text-amber-950">Tạo bài tập</button>
      </div>
      <div className="flex flex-wrap gap-2" aria-label="Lọc bài tập">
        {([['ALL', 'Tất cả'], ['MINE', 'Bài của tôi'], ['PUBLIC', 'Công khai']] as const).map(([value, label]) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)} className={`${button} ${filter === value ? 'border-amber-500 bg-amber-100' : 'bg-white'}`}>{label}</button>)}
      </div>
      {error && <div role="alert" className="space-y-2"><p className="text-sm font-bold text-rose-900">{error}</p><button className={button} onClick={() => void load()}>Thử lại</button></div>}
      {loading ? <p role="status" className="text-base font-bold text-slate-800 dark:text-white">Đang tải thư viện...</p> : !error && shown.length === 0 ? <p className="rounded-2xl border-2 border-slate-200 bg-white p-6 text-base font-semibold text-slate-800">Chưa có bài tập trong mục này. Bạn có thể tạo bài mới nhé.</p> : (
        <ul className="grid gap-4 md:grid-cols-2">
          {shown.map((item) => <li key={item.id} className="space-y-3 rounded-2xl border-2 border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-sm font-bold text-slate-800">{item.subject}</span><span className="text-sm font-bold text-slate-800">{item.visibility === 'PUBLIC' ? 'Công khai' : 'Riêng tư'}</span></div>
            <h2 className="break-words text-lg font-black text-slate-900">{item.title}</h2>
            <p className="text-sm font-semibold text-slate-800">{item.questionsCount} câu hỏi · Tác giả: {item.authorName}</p>
            <div className="flex flex-wrap gap-2"><button className="min-h-11 rounded-xl bg-amber-400 px-4 text-sm font-extrabold text-amber-950" onClick={() => setPlaying(item)}>Làm bài</button>{user?.id === item.authorId && <><button className={button} onClick={() => setEditing(item)}>Chỉnh sửa</button><button className={button} onClick={() => void toggle(item.id)}>{item.visibility === 'PUBLIC' ? 'Chuyển riêng tư' : 'Chia sẻ công khai'}</button></>}</div>
          </li>)}
        </ul>
      )}
      <MotionDialog open={editing !== null} onClose={closeEditor} ariaLabel="Soạn bài tập" panelClassName="max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 shadow-xl sm:p-7">
        {editing && <ExerciseEditor key={editing === 'new' ? 'new' : editing.id} item={editing === 'new' ? undefined : editing} saving={saving} onCancel={closeEditor} onSave={async (dto) => { await save(dto, editing === 'new' ? undefined : editing.id); closeEditor(); }} />}
      </MotionDialog>
      <MotionDialog open={playing !== null} onClose={closePlayer} ariaLabel="Làm bài tập" panelClassName="max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 shadow-xl sm:p-7">
        {playing && <ExercisePlayer key={playing.id} item={playing} onClose={closePlayer} />}
      </MotionDialog>
    </div>
  );
}
