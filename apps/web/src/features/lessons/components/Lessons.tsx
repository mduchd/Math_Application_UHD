'use client';

import { useState } from 'react';
import Link from 'next/link';
import { sampleLessons } from '../data/sample-lessons';

export function Lessons() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const lesson = sampleLessons.find((item) => item.id === selectedId);
  const select = (id: string | null) => { setSelectedId(id); setShowAnswer(false); };
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div><h1 className="text-2xl font-black text-slate-900 dark:text-white md:text-3xl">Bài học</h1><p className="mt-2 text-base font-semibold text-slate-800 dark:text-slate-100">Những bài dưới đây là nội dung tham khảo. Bài học theo SGK sẽ được bổ sung sau.</p></div>
      {!lesson ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {sampleLessons.map((item) => <li key={item.id} className="space-y-3 rounded-2xl border-2 border-slate-200 bg-white p-5"><h2 className="text-lg font-black text-slate-900">{item.title}</h2><p className="text-sm font-semibold text-slate-800">{item.introduction}</p><button onClick={() => select(item.id)} className="min-h-11 rounded-xl bg-amber-400 px-4 text-sm font-extrabold text-amber-950">Mở bài học</button></li>)}
        </ul>
      ) : (
        <article className="space-y-5 rounded-3xl border-2 border-slate-200 bg-white p-5 sm:p-7">
          <button onClick={() => select(null)} className="min-h-11 rounded-xl border-2 border-slate-300 px-4 text-sm font-extrabold text-slate-900">Quay lại danh sách</button>
          <h2 className="text-xl font-black text-slate-900">{lesson.title}</h2>
          <p className="text-base font-semibold text-slate-800">{lesson.introduction}</p>
          <ol className="list-inside list-decimal space-y-2 text-base font-semibold text-slate-800">{lesson.steps.map((step) => <li key={step}>{step}</li>)}</ol>
          <div className="space-y-3 rounded-2xl bg-amber-50 p-4"><h3 className="text-base font-extrabold text-slate-900">Cùng xem ví dụ</h3><p className="text-base font-bold text-slate-900">{lesson.example}</p><button onClick={() => setShowAnswer(!showAnswer)} aria-expanded={showAnswer} className="min-h-11 rounded-xl border-2 border-amber-500 bg-white px-4 text-sm font-extrabold text-amber-950">{showAnswer ? 'Ẩn lời giải' : 'Xem lời giải'}</button>{showAnswer && <p className="text-base font-semibold text-slate-900">{lesson.answer}</p>}</div>
          <Link href="/library" className="inline-flex min-h-11 items-center rounded-xl bg-amber-400 px-4 text-sm font-extrabold text-amber-950">Đến thư viện ôn tập</Link>
        </article>
      )}
    </div>
  );
}
