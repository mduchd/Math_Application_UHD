import type { TopicResult } from '@kid-elearning/types';

function describe({ correct, total }: TopicResult) {
  if (correct === total) return { status: 'Vững rồi', bar: 'bg-emerald-500' };
  if (correct * 2 > total) return { status: 'Gần được rồi', bar: 'bg-amber-400' };
  return { status: 'Cần luyện thêm', bar: 'bg-rose-400' };
}

export function TopicResults({ topics }: { topics: TopicResult[] }) {
  if (topics.length === 0) return null;
  return (
    <section
      aria-labelledby="topic-results-title"
      className="space-y-5 rounded-4xl border-2 border-kid-border bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/90 md:p-8"
    >
      <h3 id="topic-results-title" className="font-display text-xl font-black text-slate-800 dark:text-white">
        Bé mạnh và yếu ở đâu?
      </h3>
      <ul className="space-y-4">
        {topics.map((item) => {
          const { status, bar } = describe(item);
          return (
            <li key={item.topic} className="space-y-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <span className="text-base font-extrabold text-slate-900 dark:text-white">{item.label}</span>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  {status} · đúng {item.correct}/{item.total} câu
                </span>
              </div>
              <div aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full origin-left rounded-full transition-transform duration-500 motion-reduce:transition-none ${bar}`}
                  style={{ transform: `scaleX(${item.correct / item.total})` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
