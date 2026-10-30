'use client';

import React from 'react';
import Image from 'next/image';
import { AuthRole } from '../types';

interface AuthHeroBannerProps {
  role: AuthRole;
  mode?: 'login' | 'register';
}

export const AuthHeroBanner: React.FC<AuthHeroBannerProps> = ({ role, mode = 'login' }) => {
  const isTeacher = role === 'teacher';

  return (
    <div className="auth-hero-banner relative flex h-full flex-col justify-between overflow-hidden rounded-[28px] bg-gradient-to-br from-[#D9EDF7] via-[#C5E4F3] to-[#B8DDF2] p-6 text-slate-900 sm:p-8 lg:min-h-[520px]">
      {/* Decorative ambient radial blurs */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-sky-400/20 rounded-full blur-3xl pointer-events-none" />

      {/* Top Content */}
      <div className="relative z-10 space-y-3">
        {/* Catchy Kid Commercial Headline */}
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display font-black text-slate-900 leading-tight tracking-tight">
          {isTeacher
            ? 'Dạy học và theo dõi tiến độ tại một nơi'
            : mode === 'register'
              ? 'Bắt đầu hành trình học tập cùng Cú Bi'
              : 'Học vui mỗi ngày cùng Cú Bi'}
        </h2>

        {/* Subtitle with high contrast readable text */}
        <p className="text-sm sm:text-base font-bold text-slate-800 leading-relaxed max-w-md">
          {isTeacher
            ? 'Giao bài, quản lý lớp và nắm tiến độ của từng học sinh.'
            : 'Bài tập Toán tương tác dành cho học sinh tiểu học.'}
        </p>
      </div>

      {/* Middle Illustration: Cú Bi at the Study Desk */}
      <div className="relative z-10 mt-4 h-36 overflow-hidden rounded-2xl sm:h-48 lg:mt-6 lg:min-h-48 lg:flex-1">
        <Image
          src="/assets/mascot/owl-pastel.png"
          alt="Cú Bi cùng bạn nhỏ học đếm"
          fill
          sizes="(min-width: 1024px) 450px, 100vw"
          className="object-cover object-right"
        />
      </div>

    </div>
  );
};
