'use client';

import { useState } from 'react';
import { skillPaths } from '../data/scenarios';

export function LifeSkills() {
  const [pathId, setPathId] = useState(skillPaths[0].id);
  const [choices, setChoices] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const path = skillPaths.find((item) => item.id === pathId) ?? skillPaths[0];
  function choosePath(id: string) { setPathId(id); setChoices({}); setChecked({}); }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div><h1 className="text-2xl font-black text-slate-900 dark:text-white md:text-3xl">Cùng học kỹ năng sống</h1><p className="mt-2 text-base font-semibold text-slate-800 dark:text-slate-100">Chọn một hành trình và cùng xử lý những tình huống gần gũi nhé.</p></div>
      <div className="flex flex-wrap gap-2" aria-label="Chọn hành trình">
        {skillPaths.map((item) => <button key={item.id} type="button" aria-pressed={pathId === item.id} onClick={() => choosePath(item.id)} className={`min-h-11 rounded-xl border-2 px-4 py-2 text-sm font-extrabold text-slate-900 ${pathId === item.id ? 'border-amber-500 bg-amber-100' : 'border-slate-300 bg-white'}`}>{item.title}</button>)}
      </div>
      <section className="space-y-5 rounded-3xl border-2 border-slate-200 bg-white p-5 sm:p-7" aria-labelledby="skill-path-title">
        <div><h2 id="skill-path-title" className="text-xl font-black text-slate-900">{path.title}</h2><p className="mt-2 text-base font-semibold text-slate-800">{path.intro}</p></div>
        {path.scenarios.map((scenario, index) => (
          <fieldset key={index} className="space-y-3 rounded-2xl border-2 border-slate-200 p-4">
            <legend className="px-1 text-base font-black text-slate-900">Tình huống {index + 1}</legend>
            <p className="text-base font-bold text-slate-900">{scenario.question}</p>
            {scenario.options.map((option, optionIndex) => <label key={optionIndex} className="flex min-h-11 items-start gap-3 rounded-xl px-2 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-100"><input className="mt-1" type="radio" name={`scenario-${index}`} checked={choices[index] === optionIndex} onChange={() => { setChoices((all) => ({ ...all, [index]: optionIndex })); setChecked((all) => ({ ...all, [index]: false })); }} />{option}</label>)}
            <button disabled={choices[index] === undefined} onClick={() => setChecked((all) => ({ ...all, [index]: true }))} className="min-h-11 rounded-xl bg-amber-400 px-4 text-sm font-extrabold text-amber-950 disabled:opacity-50">Kiểm tra đáp án</button>
            {checked[index] && <div role="status" className="space-y-1 rounded-xl bg-amber-50 p-4 text-sm font-bold text-slate-900"><p>{choices[index] === scenario.correctIndex ? 'Bạn chọn đúng rồi!' : 'Chưa đúng rồi, mình cùng xem nhé!'}</p><p>{scenario.explanation}</p></div>}
          </fieldset>
        ))}
        <div className="space-y-2 border-t border-slate-200 pt-4"><p className="text-sm font-extrabold text-slate-900">Tài liệu tham khảo cho người lớn</p>{path.sources.map((source) => <p key={source.href}><a href={source.href} target="_blank" rel="noreferrer" className="text-sm font-bold text-slate-900 underline">{source.label}</a></p>)}</div>
      </section>
    </div>
  );
}
