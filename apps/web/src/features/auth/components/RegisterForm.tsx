'use client';

import type { ReactNode } from 'react';
import { GoogleLoginButton } from '@/components/auth/GoogleLoginButton';
import { useRegister } from '../hooks/useRegister';
import { AUTH_MASCOTS, type AuthRole } from '../types';
import { InputField } from './InputField';
import { RoleSwitcher } from './RoleSwitcher';

interface RegisterFormProps {
  role: AuthRole;
  onRoleChange: (role: AuthRole) => void;
  redirectPath?: string | null;
  alternateAction: ReactNode;
  ready: boolean;
}

export function RegisterForm({ role, onRoleChange, redirectPath, alternateAction, ready }: RegisterFormProps) {
  const { pending, error, setError, submit } = useRegister(role, redirectPath);
  const student = role === 'student';
  const busy = !ready || pending;

  function selectRole(nextRole: AuthRole) {
    if (nextRole === role) return;
    setError('');
    onRoleChange(nextRole);
  }

  return (
    <div className="space-y-3 sm:space-y-4">
      <RoleSwitcher role={role} disabled={busy} onChange={selectRole} />

      <form key={`registration-${role}`} method="post" onSubmit={submit} className="space-y-2 sm:space-y-3">
        <InputField label="Họ và tên" name="fullName" autoComplete="name" className="text-base" required />
        {!student && (
          <InputField label="Email" name="email" type="email" autoComplete="email" className="text-base" required />
        )}
        <InputField
          label={student ? 'Mã PIN (4–6 số)' : 'Mật khẩu (ít nhất 6 ký tự)'}
          name="password"
          isPassword
          passwordLabel={student ? 'mã PIN' : undefined}
          inputMode={student ? 'numeric' : undefined}
          maxLength={student ? 6 : undefined}
          autoComplete="new-password"
          className="text-base"
          required
        />
        <label className="block space-y-1.5 text-sm font-black">
          <span>{student ? 'Lớp đang học' : 'Lớp phụ trách chính'}</span>
          <select name="gradeLevel" defaultValue="3" className="kid-input text-base">
            {[1, 2, 3, 4, 5].map((grade) => <option key={grade} value={grade}>Lớp {grade}</option>)}
          </select>
        </label>
        {student && (
          <details className="text-sm">
            <summary className="min-h-11 w-fit cursor-pointer rounded-lg py-3 font-extrabold hover:underline">
              Đổi linh vật
            </summary>
            <label className="block space-y-1.5 font-black">
              <span className="sr-only">Linh vật</span>
              <select name="mascot" defaultValue="owl" className="kid-input text-base">
                {AUTH_MASCOTS.map((mascot) => <option key={mascot.id} value={mascot.id}>{mascot.label}</option>)}
              </select>
            </label>
          </details>
        )}
        {error && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-bold text-rose-900">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className="kid-button-primary w-full motion-reduce:transition-none">
          {pending ? 'Đang tạo tài khoản…' : 'Tạo tài khoản'}
        </button>
      </form>

      <GoogleLoginButton
        key={role}
        role={student ? 'STUDENT' : 'TEACHER'}
        redirectPath={redirectPath || undefined}
        onError={setError}
        disabled={busy}
      />

      <div className="border-t border-slate-200 pt-1 dark:border-slate-700">{alternateAction}</div>
    </div>
  );
}
