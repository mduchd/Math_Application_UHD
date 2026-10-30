'use client';

import { FormEvent, useState } from 'react';
import { CreateLibraryItemDto, LibraryItem, LibraryQuestion, VisibilityState } from '@kid-elearning/types';
import { getQuestions } from '../utils/questions';

const field = 'w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-3 text-sm font-semibold text-slate-900 focus:border-amber-500 focus:outline-none';
const action = 'min-h-11 rounded-xl border-2 border-slate-300 px-4 py-2 text-sm font-extrabold text-slate-900 hover:bg-slate-100';
const emptyQuestion = (): LibraryQuestion => ({ prompt: '', options: ['', ''], correctIndex: 0, explanation: '' });

export function ExerciseEditor({ item, saving, onSave, onCancel }: {
  item?: LibraryItem; saving: boolean; onSave: (dto: CreateLibraryItemDto) => Promise<void>; onCancel: () => void;
}) {
  const [title, setTitle] = useState(item?.title ?? '');
  const [subject, setSubject] = useState(item?.subject ?? 'Toán học');
  const [visibility, setVisibility] = useState<VisibilityState>(item?.visibility ?? 'PRIVATE');
  const [questions, setQuestions] = useState<LibraryQuestion[]>(() => item && getQuestions(item).length ? getQuestions(item) : [emptyQuestion()]);
  const [error, setError] = useState('');
  const update = (index: number, patch: Partial<LibraryQuestion>) => setQuestions((previous) => previous.map((q, i) => i === index ? { ...q, ...patch } : q));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || questions.some((q) => !q.prompt.trim() || q.options.some((o) => !o.trim()))) {
      setError('Bạn hãy nhập tiêu đề, câu hỏi và tất cả lựa chọn nhé.');
      return;
    }
    setError('');
    try {
      await onSave({ title: title.trim(), subject, visibility, itemType: 'EXERCISE', content: {
        questions: questions.map((q) => ({ ...q, prompt: q.prompt.trim(), options: q.options.map((o) => o.trim()), explanation: q.explanation.trim() })),
      } });
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Chưa lưu được bài tập. Bạn hãy thử lại nhé.'); }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <h2 className="text-xl font-black text-slate-900">{item ? 'Chỉnh sửa bài tập' : 'Tạo bài tập'}</h2>
      {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm font-bold text-rose-900">{error}</p>}
      <label className="block space-y-1 text-sm font-extrabold text-slate-900">Tên bài tập<input className={field} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={150} required /></label>
      <label className="block space-y-1 text-sm font-extrabold text-slate-900">Môn học
        <select className={field} value={subject} onChange={(e) => setSubject(e.target.value)}>
          <option>Toán học</option><option>Tiếng Việt</option><option>Kỹ năng sống</option><option>Tiếng Anh</option>
        </select>
      </label>
      <label className="block space-y-1 text-sm font-extrabold text-slate-900">Quyền chia sẻ
        <select className={field} value={visibility} onChange={(e) => setVisibility(e.target.value as VisibilityState)}><option value="PRIVATE">Riêng tư</option><option value="PUBLIC">Công khai</option></select>
      </label>
      {questions.map((question, index) => (
        <fieldset key={index} className="space-y-3 rounded-2xl border-2 border-slate-200 p-4">
          <legend className="px-1 text-base font-black text-slate-900">Câu {index + 1}</legend>
          <label className="block space-y-1 text-sm font-extrabold text-slate-900">Câu hỏi<textarea className={field} rows={2} maxLength={1000} value={question.prompt} onChange={(e) => update(index, { prompt: e.target.value })} required /></label>
          {question.options.map((option, optionIndex) => (
            <div key={optionIndex} className="space-y-1">
              <label className="block text-sm font-extrabold text-slate-900">Lựa chọn {optionIndex + 1}<input className={field} value={option} maxLength={300} onChange={(e) => update(index, { options: question.options.map((o, i) => i === optionIndex ? e.target.value : o) })} required /></label>
              <label className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-slate-900"><input type="radio" name={`correct-${index}`} checked={question.correctIndex === optionIndex} onChange={() => update(index, { correctIndex: optionIndex })} />Đây là đáp án đúng</label>
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            {question.options.length < 4 && <button type="button" className={action} onClick={() => update(index, { options: [...question.options, ''] })}>Thêm lựa chọn</button>}
            {question.options.length > 2 && <button type="button" className={action} onClick={() => update(index, { options: question.options.slice(0, -1), correctIndex: Math.min(question.correctIndex, question.options.length - 2) })}>Bỏ lựa chọn cuối</button>}
          </div>
          <label className="block space-y-1 text-sm font-extrabold text-slate-900">Lời giải (không bắt buộc)<textarea className={field} rows={2} maxLength={1000} value={question.explanation} onChange={(e) => update(index, { explanation: e.target.value })} /></label>
          {questions.length > 1 && <button type="button" className={action} onClick={() => setQuestions((all) => all.filter((_, i) => i !== index))}>Xóa câu {index + 1}</button>}
        </fieldset>
      ))}
      {questions.length < 20 && <button type="button" className={action} onClick={() => setQuestions((all) => [...all, emptyQuestion()])}>Thêm câu hỏi</button>}
      <div className="flex flex-wrap gap-3"><button type="button" onClick={onCancel} className={action}>Hủy</button><button disabled={saving} type="submit" className="min-h-11 rounded-xl bg-amber-400 px-5 py-2 text-sm font-extrabold text-amber-950 disabled:opacity-60">{saving ? 'Đang lưu...' : 'Lưu bài tập'}</button></div>
    </form>
  );
}
