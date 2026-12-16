'use client';

import type { ReactNode } from 'react';
import { GoogleLoginButton } from '@/components/auth/GoogleLoginButton';
import { useLogin } from '../hooks/useLogin';
import type { AuthRole } from '../types';
import { InputField } from './InputField';
import { RoleSwitcher } from './RoleSwitcher';

interface LoginFormProps {
  role: AuthRole;
  onRoleChange: (role: AuthRole) => void;
  redirectPath?: string | null;
  alternateAction: ReactNode;
  ready: boolean;
}

export function LoginForm({ role, onRoleChange, redirectPath, alternateAction, ready }: LoginFormProps) {
  const { pending, error, setError, submit, tryAsGuest } = useLogin(role, redirectPath);
  const student = role === 'student';
  const busy = !ready || pending !== null;

  function selectRole(nextRole: AuthRole) {
    if (nextRole === role) return;
    setError('');
    onRoleChange(nextRole);
  }

  return (
    <div className="space-y-3 sm:space-y-4">
      <RoleSwitcher role={role} disabled={busy} onChange={selectRole} />

      <form key={`credentials-${role}`} method="post" onSubmit={submit} className="space-y-2 sm:space-y-3">
        <InputField
          label={student ? 'Tên hoặc tên đăng nhập' : 'Email'}
          name="identifier"
          type={student ? 'text' : 'email'}
          autoComplete="username"
          autoCapitalize="none"
          className="text-base"
          required
        />
        <InputField
          label={student ? 'Mã PIN (4–6 số)' : 'Mật khẩu'}
          name="password"
          isPassword
          passwordLabel={student ? 'mã PIN' : undefined}
          inputMode={student ? 'numeric' : undefined}
          maxLength={student ? 6 : undefined}
          autoComplete="current-password"
          className="text-base"
          required
        />

        {error && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-bold text-rose-900">
            {error}
          </p>
        )}

        <button type="submit" disabled={busy} className="kid-button-primary w-full motion-reduce:transition-none">
          {pending === 'credentials' ? 'Đang đăng nhập…' : 'Đăng nhập'}
        </button>

        <details className="text-sm">
          <summary className="min-h-11 w-fit cursor-pointer rounded-lg py-3 font-extrabold hover:underline">
            {student ? 'Quên mã PIN?' : 'Quên mật khẩu?'}
          </summary>
          <p className="rounded-xl bg-slate-100 px-3 py-2 font-semibold dark:bg-slate-800">
            {student
              ? 'Bạn nhờ phụ huynh hoặc giáo viên kiểm tra lại mã PIN nhé.'
              : 'Thầy cô liên hệ quản trị viên nhà trường hoặc bộ phận hỗ trợ để lấy lại mật khẩu.'}
          </p>
        </details>
      </form>

      <GoogleLoginButton
        key={role}
        role={student ? 'STUDENT' : 'TEACHER'}
        redirectPath={redirectPath || undefined}
        onError={setError}
        disabled={busy}
      />

      <div className="flex flex-wrap items-center justify-between gap-x-3 border-t border-slate-200 pt-1 text-sm font-extrabold dark:border-slate-700">
        {alternateAction}
        {student && (
          <button
            type="button"
            onClick={tryAsGuest}
            disabled={busy}
            className="min-h-11 rounded-lg underline underline-offset-4 hover:text-amber-950 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:text-amber-200"
          >
            {pending === 'guest' ? 'Đang mở lớp học…' : 'Học thử không cần tài khoản'}
          </button>
        )}
      </div>
    </div>
  );
}
