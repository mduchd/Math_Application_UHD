'use client';
import { GameMapId } from '@kid-elearning/types';
import { MascotOwl } from '@/components/kid/MascotOwl';

const backgrounds: Record<GameMapId, string> = { addition: '#c7ecfc', subtraction: '#b4e8ed', mixed: '#d6f1c9', properties: '#e7dcfa', 'missing-addend': '#C9E5F2', review: '#ffdfd4' };
export function AdventureScene({ mapId, steps }: { mapId: GameMapId; steps: number }) {
  const completed = Math.max(0, Math.min(3, steps));
  return <div aria-hidden="true" className="relative h-40 overflow-hidden rounded-3xl border-2 border-slate-200 sm:h-52" style={{ background: backgrounds[mapId] }}>
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 720 210" preserveAspectRatio="none">
      {mapId === 'addition' && <><path d="M0 156 Q80 125 145 155 L145 210H0ZM575 155 Q650 125 720 155V210H575Z" fill="#63bb91"/><path d="M30 40q0-14 17-13 10-18 28 0 20-2 20 13Z M515 55q0-14 17-13 10-18 28 0 20-2 20 13Z" fill="white"/></>}
      {mapId === 'subtraction' && <><path d="M0 147Q90 130 180 147T360 147T540 147T720 147V210H0Z" fill="#49b4cc"/><path d="M0 175Q90 158 180 175T360 175T540 175T720 175" stroke="#e6ffff" strokeWidth="5" fill="none"/><path d="M630 196v-42m0 15-20-16m20 29 20-20" stroke="#ed8269" strokeWidth="9" strokeLinecap="round"/><g transform={`translate(${completed * 130} 0)`}><path d="M20 156h115l-18 24H41Z" fill="#dc8b39" stroke="#74451c" strokeWidth="4"/><path d="M76 155V91l39 55H76" fill="#F0F8FC" stroke="#74451c" strokeWidth="4"/></g></>}
      {mapId === 'mixed' && <><path d="M0 157Q120 130 220 158T440 158T720 148V210H0Z" fill="#75bd78"/><path d="M60 153V73m-45 15 45-54 45 54ZM630 153V73m-45 15 45-54 45 54Z" fill="#32976b" stroke="#226e50" strokeWidth="6"/><path d="M530 155V72q40-45 80 0v83" stroke="#756047" strokeWidth="8" fill="none"/>{completed < 3 && <path d="M570 75v80" stroke="#756047" strokeWidth="6"/>}</>}
      {mapId === 'properties' && <><path d="M0 150H720V210H0Z" fill="#b7a2d3"/><rect x="577" y="55" width="88" height="86" rx="20" fill="#eee7ff" stroke="#67549c" strokeWidth="6"/><circle cx="605" cy="88" r="7" fill="#67549c"/><circle cx="638" cy="88" r="7" fill="#67549c"/><path d="M602 117h38" stroke="#67549c" strokeWidth="6" strokeLinecap="round"/>{completed >= 1 && <rect x="590" y="142" width="63" height="42" rx="12" fill="#faf5ff" stroke="#67549c" strokeWidth="6"/>}{completed >= 2 && <path d="M588 153l-23 15m90-15 23 15" stroke="#67549c" strokeWidth="10" strokeLinecap="round"/>}{completed >= 3 && <path d="M606 184v16m33-16v16" stroke="#67549c" strokeWidth="10" strokeLinecap="round"/>}</>}
      {mapId === 'missing-addend' && <><path d="M0 150Q130 125 250 156T510 155T720 151V210H0Z" fill="#d6ac6e"/><path d="M590 122h76v55h-76z" fill="#a7642b" stroke="#74451c" strokeWidth="6"/><path d={completed === 3 ? 'M590 122q25-60 72-50l-6 25q-32-7-66 25' : 'M590 125q38-42 76 0'} fill="#e5aa4e" stroke="#74451c" strokeWidth="6"/>{completed < 3 && <circle cx="628" cy="144" r="8" fill="#B8DDF2"/>}</>}
      {mapId === 'review' && <><path d="M0 150H720V210H0Z" fill="#f3b79d"/><path d="M610 80h45v65h-45z M590 145h85v20h-85z" fill="#e5a542" stroke="#855922" strokeWidth="5"/><path d="M621 80V55h23v25" stroke="#855922" strokeWidth="5" fill="none"/></>}
      {[0,1,2].map((index) => <rect key={index} x={155 + index * 140} y="158" width="120" height="18" rx="9" fill={index < completed ? '#C9E5F2' : '#ffffff'} stroke="#8b6d46" strokeWidth="3" strokeDasharray={index < completed ? undefined : '7 7'} />)}
    </svg>
    <div className="absolute bottom-[15%] motion-safe:transition-[left] motion-safe:duration-700" style={{ left: `${4 + completed * 22}%` }}><MascotOwl size="sm" mood={completed === 3 ? 'celebrating' : 'happy'} /></div>
  </div>;
}
