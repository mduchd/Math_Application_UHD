'use client';

import React from 'react';
import Link from 'next/link';
import { m } from 'framer-motion';
import { Star, Search } from 'lucide-react';
import { sound } from '@/lib/sound';
import { AppLogo } from '@/components/kid/AppLogo';
import { AccountExitButton } from '@/components/auth/AccountExitButton';
import type { User } from '@/stores/useAppStore';

interface StudentTopHeaderProps {
  currentUser: User | null;
  stars: number;
  onLogout: () => void;
}

export const StudentTopHeader: React.FC<StudentTopHeaderProps> = ({
  currentUser,
  stars,
  onLogout,
}) => {
  const gradeText = currentUser?.gradeLevel ? `Lớp ${currentUser.gradeLevel}` : 'Lớp 4';

  const handleNavClick = () => {
    sound.playPop();
  };

  return (
    <header className="h-16 px-3 lg:px-8 flex items-center justify-between gap-2 border-b border-amber-200/40 dark:border-slate-800/60 bg-kid-cream/95 dark:bg-[#0B1120]/95 backdrop-blur-md sticky top-0 z-10 motion-safe:transition-colors">
      {/* Left: Mobile Brand & Search Bar */}
      <div className="flex min-w-0 items-center gap-4 flex-1 max-w-xl">
        {/* Visible only on mobile when sidebar is hidden */}
        <div className="md:hidden flex items-center gap-2">
          <Link href="/" onClick={handleNavClick} className="inline-flex size-11 items-center justify-center rounded-xl">
            <AppLogo size="xs" variant="icon" />
          </Link>
        </div>

        {/* Search input matching app content */}
        <div className="relative w-full max-w-md hidden sm:block">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Tìm kiếm bài học, trò chơi, chủ đề..."
            className="kid-input pl-10 pr-4 py-2"
          />
        </div>
      </div>

      {/* Right: Gamification Badges & Student Avatar */}
      <div className="flex min-w-0 items-center gap-2 md:gap-3">
        {/* Star Badge */}
        <div className="flex shrink-0 items-center gap-1 bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-200 dark:border-amber-600/50 px-2 py-1.5 rounded-2xl shadow-xs">
          <m.span
            className="inline-flex"
            animate={{ rotate: [0, 10, -8, 0], scale: [1, 1.12, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 2.4, ease: 'easeInOut' }}
          >
            <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
          </m.span>
          <span className="whitespace-nowrap font-black font-display text-sm text-amber-900 dark:text-amber-200">
            {stars} Sao
          </span>
        </div>

        {/* Grade Level Badge */}
        <span className="hidden lg:inline-flex shrink-0 items-center gap-1 whitespace-nowrap px-3 py-1.5 bg-sky-50 dark:bg-sky-950/40 text-slate-900 dark:text-sky-300 rounded-2xl text-sm font-black border-2 border-sky-200 dark:border-sky-700/50">
          {gradeText}
        </span>

        {/* Student Profile Pill */}
        {currentUser ? (
          <div className="flex min-w-0 items-center gap-2">
            <div
              className={`flex min-w-0 items-center gap-2 px-2 sm:px-3 py-1.5 rounded-2xl border-2 shadow-xs ${
                currentUser.isGuest
                  ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700/50'
                  : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-700/50'
              }`}
            >
              <span className="text-lg md:text-xl">{currentUser.avatarMascot || '🐰'}</span>
              <span
                className={`hidden min-[360px]:inline font-extrabold text-sm max-w-[55px] sm:max-w-[110px] truncate ${
                  currentUser.isGuest
                    ? 'text-amber-950 dark:text-amber-200'
                    : 'text-emerald-900 dark:text-emerald-200'
                }`}
              >
                {currentUser.isGuest ? 'Khách' : currentUser.fullName}
              </span>
            </div>
            <AccountExitButton onClick={onLogout} isGuest={currentUser.isGuest} />
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              href="/login?role=student"
              onClick={handleNavClick}
              className="flex min-h-11 shrink-0 items-center whitespace-nowrap px-2.5 rounded-xl text-sm font-extrabold border border-slate-300 dark:border-slate-700 hover:border-amber-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-white motion-safe:transition-colors"
            >
              Đăng nhập
            </Link>
            <Link
              href="/assessment"
              onClick={handleNavClick}
              className="flex min-h-11 shrink-0 items-center whitespace-nowrap bg-amber-400 text-amber-950 px-2.5 rounded-xl text-sm font-extrabold border-2 border-amber-500 hover:bg-amber-300 motion-safe:transition-colors"
            >
              <span>Khảo sát</span>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};
