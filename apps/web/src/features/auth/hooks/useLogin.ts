'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { loginAsGuest, loginStudent, loginTeacher } from '@/lib/api';
import { sound } from '@/lib/sound';
import { useAppStore } from '@/stores/useAppStore';
import type { AuthRole } from '../types';

type LoginMethod = 'credentials' | 'guest';

export function useLogin(role: AuthRole, redirectPath?: string | null) {
  const router = useRouter();
  const setUser = useAppStore((state) => state.setUser);
  const [pending, setPending] = useState<LoginMethod | null>(null);
  const [error, setError] = useState('');

  async function signIn(method: LoginMethod, credentials?: FormData) {
    if (pending) return;
    setError('');

    const identifier = String(credentials?.get('identifier') ?? '').trim();
    const password = String(credentials?.get('password') ?? '');
    if (method === 'credentials' && role === 'student') {
      if (!identifier) {
        setError('Bạn nhập tên hoặc tên đăng nhập của mình nhé.');
        return;
      }
      if (!/^\d{4,6}$/.test(password)) {
        setError('Bạn nhập mã PIN từ 4 đến 6 chữ số nhé.');
        return;
      }
    }

    setPending(method);
    try {
      const result = method === 'guest'
        ? await loginAsGuest()
        : role === 'student'
          ? await loginStudent({ identifier, pin: password })
          : await loginTeacher({ email: identifier, password });

      setUser(result.user);
      sound.playSuccess();
      router.replace(redirectPath || (role === 'teacher' ? '/classes' : '/classroom'));
    } catch (cause) {
      setError(cause instanceof Error && cause.message !== 'Failed to fetch'
        ? cause.message
        : 'Chưa kết nối được. Bạn thử lại giúp Cú Bi nhé.');
      setPending(null);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void signIn('credentials', new FormData(event.currentTarget));
  }

  return { pending, error, setError, submit, tryAsGuest: () => void signIn('guest') };
}
