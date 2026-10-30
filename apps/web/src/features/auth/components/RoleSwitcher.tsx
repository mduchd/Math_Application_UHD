'use client';

import React from 'react';
import { m } from 'framer-motion';
import { sound } from '@/lib/sound';
import { AuthRole } from '../types';

interface RoleSwitcherProps {
  role: AuthRole;
  onChange: (newRole: AuthRole) => void;
}

export const RoleSwitcher: React.FC<RoleSwitcherProps> = ({ role, onChange }) => {
  const handleSelect = (selectedRole: AuthRole) => {
    if (selectedRole !== role) {
      sound.playPop();
      onChange(selectedRole);
    }
  };

  return (
    <div className="auth-role-switcher relative p-1.5 bg-slate-100 rounded-2xl grid grid-cols-2 gap-1.5 select-none">
      <button
        type="button"
        onClick={() => handleSelect('student')}
        aria-pressed={role === 'student'}
        className={`relative z-10 rounded-xl min-h-11 px-3 py-2.5 text-sm font-black transition-colors ${
          role === 'student' ? 'text-slate-900 font-black' : 'text-slate-700 hover:text-slate-900'
        }`}
      >
        Học sinh
      </button>

      <button
        type="button"
        onClick={() => handleSelect('teacher')}
        aria-pressed={role === 'teacher'}
        className={`relative z-10 rounded-xl min-h-11 px-3 py-2.5 text-sm font-black transition-colors ${
          role === 'teacher' ? 'text-slate-900 font-black' : 'text-slate-700 hover:text-slate-900'
        }`}
      >
        Giáo viên
      </button>

      {/* Animated selected role background */}
      <m.div
        layout
        className="absolute inset-y-1.5 rounded-xl bg-kid-blue"
        style={{
          left: role === 'student' ? '6px' : '50%',
          right: role === 'student' ? '50%' : '6px',
        }}
        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
      />
    </div>
  );
};
