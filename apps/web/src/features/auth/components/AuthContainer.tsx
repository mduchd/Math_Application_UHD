'use client';

import { useEffect, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { AuthRole } from '../types';
import { AuthPopup } from './AuthPopup';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';

export type AuthMode = 'login' | 'register';

interface AuthContainerProps {
  mode: AuthMode;
  initialRole: AuthRole;
  redirectPath?: string | null;
  overlay?: boolean;
}

export function AuthContainer({
  mode: initialMode,
  initialRole,
  redirectPath,
  overlay = false,
}: AuthContainerProps) {
  const router = useRouter();
  const [mode, setMode] = useState(initialMode);
  const [role, setRole] = useState(initialRole);
  const [ready, setReady] = useState(false);

  useEffect(() => setReady(true), []);

  const isLogin = mode === 'login';
  const destination = role === initialRole ? redirectPath : null;
  const nextMode = isLogin ? 'register' : 'login';
  const query = new URLSearchParams({ role });
  if (destination) query.set('redirect', destination);
  const switchHref = `/${nextMode}?${query}`;

  function dismiss() {
    if (overlay) router.back();
    else router.replace('/');
  }

  function switchMode(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    window.history.replaceState(null, '', switchHref);
    setMode(nextMode);
  }

  const alternateAction = (
    <Link
      href={switchHref}
      onClick={switchMode}
      prefetch={false}
      className="inline-flex min-h-11 items-center rounded-lg text-sm font-extrabold underline underline-offset-4 hover:text-amber-950 dark:hover:text-amber-200"
    >
      {isLogin ? 'Tạo tài khoản' : 'Về đăng nhập'}
    </Link>
  );

  return (
    <AuthPopup title={isLogin ? 'Đăng nhập' : 'Tạo tài khoản'} overlay={overlay} onDismiss={dismiss}>
      {isLogin ? (
        <LoginForm role={role} onRoleChange={setRole} redirectPath={destination} alternateAction={alternateAction} ready={ready} />
      ) : (
        <RegisterForm role={role} onRoleChange={setRole} redirectPath={destination} alternateAction={alternateAction} ready={ready} />
      )}
    </AuthPopup>
  );
}
