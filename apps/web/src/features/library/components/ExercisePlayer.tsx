'use client';

import { FormEvent, useState } from 'react';
import { LibraryItem } from '@kid-elearning/types';
import { getQuestions } from '../utils/questions';

export function ExercisePlayer({ item, onClose }: { item: LibraryItem; onClose: () => void }) {
  const questions = getQuestions(item);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const correct = questions.filter((q, i) => answers[i] === q.correctIndex).length;
  function submit(event: FormEvent) {
    event.preventDefault();
    if (questions.some((_, i) => answers[i] === undefined)) { setError('Bạn hãy chọn đáp án cho từng câu nhé.'); return; }
    setError(''); setSubmitted(true);
  }
  return (
    <form onSubmit={submit} className="space-y-5">
      <h2 className="break-words text-xl font-black text-slate-900">{item.title}</h2>
      {questions.length === 0 ? <p className="text-base font-semibold text-slate-800">Bài này chưa có câu hỏi. Tác giả có thể chỉnh sửa để thêm câu hỏi.</p> : (
        <>
          {error && <p role="alert" className="text-sm font-bold text-rose-900">{error}</p>}
          {submitted && <p role="status" className="rounded-xl bg-amber-100 p-4 text-base font-extrabold text-amber-950">Bạn trả lời đúng {correct}/{questions.length} câu.</p>}
          {questions.map((question, index) => (
            <fieldset key={index} className="space-y-2 rounded-2xl border-2 border-slate-200 p-4">
              <legend className="px-1 text-base font-black text-slate-900">Câu {index + 1}</legend>
              <p className="break-words text-base font-bold text-slate-900">{question.prompt}</p>
              {question.options.map((option, i) => <label key={i} className="flex min-h-11 items-center gap-3 rounded-xl px-2 text-sm font-semibold text-slate-900 hover:bg-slate-100"><input type="radio" name={`answer-${index}`} checked={answers[index] === i} disabled={submitted} onChange={() => setAnswers((all) => ({ ...all, [index]: i }))} />{option}</label>)}
              {submitted && <div className="space-y-1 text-sm font-bold text-slate-900"><p>Đáp án đúng: {question.options[question.correctIndex]}</p>{question.explanation && <p>Lời giải: {question.explanation}</p>}</div>}
            </fieldset>
          ))}
          {!submitted ? <button type="submit" className="min-h-11 rounded-xl bg-amber-400 px-5 text-sm font-extrabold text-amber-950">Nộp bài</button> : <button type="button" onClick={(event) => { event.preventDefault(); setAnswers({}); setError(''); setSubmitted(false); }} className="min-h-11 rounded-xl bg-amber-400 px-5 text-sm font-extrabold text-amber-950">Làm lại</button>}
        </>
      )}
      <button type="button" onClick={onClose} className="ml-2 min-h-11 rounded-xl border-2 border-slate-300 px-4 text-sm font-extrabold text-slate-900">Đóng</button>
    </form>
  );
}
