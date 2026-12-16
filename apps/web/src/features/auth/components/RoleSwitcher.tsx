'use client';

import type { AuthRole } from '../types';

interface RoleSwitcherProps {
  role: AuthRole;
  onChange: (role: AuthRole) => void;
  disabled?: boolean;
}

const roles = [
  { value: 'student', label: 'Học sinh' },
  { value: 'teacher', label: 'Giáo viên' },
] as const;

export function RoleSwitcher({ role, onChange, disabled }: RoleSwitcherProps) {
  return (
    <div role="group" aria-label="Loại tài khoản" className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
      {roles.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={role === value}
          disabled={disabled}
          onClick={() => onChange(value)}
          className="min-h-11 rounded-xl border border-transparent px-2 text-sm font-extrabold text-slate-900 aria-pressed:border-sky-300 aria-pressed:bg-kid-blue hover:bg-white aria-pressed:hover:bg-kid-blue disabled:cursor-not-allowed motion-safe:transition-colors dark:text-slate-100 dark:aria-pressed:text-slate-900 dark:hover:bg-slate-700 dark:aria-pressed:hover:bg-kid-blue"
        >
          {label}
        </button>
      ))}
    </div>
  );
}
