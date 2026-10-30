'use client';

import React, { useEffect, useState } from 'react';
import { AuthRole } from '../types';
import Image from 'next/image';
import Link from 'next/link';
import { AppLogo } from '@/components/kid/AppLogo';
import { RoleSwitcher } from './RoleSwitcher';
import { StudentLoginForm } from './StudentLoginForm';
import { TeacherLoginForm } from './TeacherLoginForm';
import { StudentRegisterForm } from './StudentRegisterForm';
import { TeacherRegisterForm } from './TeacherRegisterForm';

interface AuthContainerProps {
  mode: 'login' | 'register';
  initialRole?: AuthRole;
  redirectPath?: string | null;
}

export const AuthContainer: React.FC<AuthContainerProps> = ({
  mode,
  initialRole = 'student',
  redirectPath,
}) => {
  const [role, setRole] = useState<AuthRole>(initialRole);

  const isLogin = mode === 'login';

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  return (
    <main
      className={`auth-viewport-shell bg-[#FAFBF9] font-body ${
        isLogin ? 'auth-login-viewport' : 'min-h-dvh p-3 sm:p-6 lg:p-8'
      }`}
    >
      <div
        className={`auth-card relative mx-auto grid w-full max-w-5xl overflow-hidden rounded-3xl bg-[#EEF5F7] shadow-[0_18px_55px_rgba(30,41,59,0.14)] lg:grid-cols-[minmax(0,1fr)_400px] lg:rounded-[36px] ${
          isLogin ? 'auth-login-card' : 'lg:min-h-[680px]'
        }`}
      >
        <div aria-hidden="true" className="auth-hero-image absolute inset-x-0 top-0 h-64 bg-gradient-to-br from-[#E5F3FA] to-[#C5E8D5] sm:h-80 lg:inset-y-0 lg:left-0 lg:right-[400px] lg:h-auto" />

        <div className="auth-hero-column relative flex min-h-64 flex-col items-end justify-end gap-7 p-5 sm:min-h-80 sm:p-8 lg:min-h-full lg:items-start lg:justify-start lg:gap-9 lg:p-8">
          <Link href="/" aria-label="Toán Vui - về trang chủ" className="auth-brand-logo inline-flex rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-800">
            <AppLogo size="lg" variant="horizontal" withSubtitle={false} />
          </Link>
          <div className="hidden lg:flex flex-1 flex-col items-center justify-center gap-5 self-stretch text-center">
            <Image src="/assets/mascot/owl-pastel.png" alt="" width={240} height={240} className="h-48 w-48 object-contain" />
            <p className="max-w-md text-4xl font-black leading-tight text-slate-900">Học vui mỗi ngày, cùng Cú Bi!</p>
          </div>
        </div>

        <div className="auth-form-column relative z-10 p-3 pt-0 sm:p-5 sm:pt-0 lg:flex lg:items-center lg:p-5">
          <section
            className={`auth-form-panel w-full rounded-3xl bg-white p-5 shadow-[0_10px_35px_rgba(71,49,18,0.15)] sm:p-8 lg:px-8 lg:py-7 ${
              isLogin ? 'auth-login-panel' : ''
            }`}
          >
            <div className="auth-form-stack flex flex-col gap-5">
              <div className="auth-form-heading space-y-1.5">
                <h1 className="font-display text-2xl font-black text-slate-900 sm:text-3xl">
                  {isLogin ? 'Chào mừng trở lại' : role === 'student' ? 'Tạo tài khoản' : 'Tạo tài khoản giáo viên'}
                </h1>
                <p className="text-sm font-semibold text-slate-800">
                  {isLogin
                    ? role === 'student'
                      ? 'Đăng nhập để tiếp tục học cùng Cú Bi.'
                      : 'Đăng nhập để quản lý lớp học.'
                    : role === 'student'
                      ? 'Tạo hồ sơ để bắt đầu học.'
                      : 'Thiết lập tài khoản để quản lý lớp học.'}
                </p>
              </div>

              <RoleSwitcher role={role} onChange={setRole} />
              {isLogin ? (
                role === 'student' ? <StudentLoginForm redirectPath={redirectPath} /> : <TeacherLoginForm redirectPath={redirectPath} />
              ) : role === 'student' ? (
                <StudentRegisterForm redirectPath={redirectPath} />
              ) : (
                <TeacherRegisterForm />
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};
