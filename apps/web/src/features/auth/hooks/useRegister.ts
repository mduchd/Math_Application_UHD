'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { registerStudent, registerTeacher } from '@/lib/api';
import { sound } from '@/lib/sound';
import { useAppStore } from '@/stores/useAppStore';
import { AUTH_MASCOTS, type AuthRole } from '../types';

export function useRegister(role: AuthRole, redirectPath?: string | null) {
  const router = useRouter();
  const setUser = useAppStore((state) => state.setUser);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setError('');

    const fields = new FormData(event.currentTarget);
    const fullName = String(fields.get('fullName') ?? '').trim();
    const password = String(fields.get('password') ?? '');
    const gradeLevel = Number(fields.get('gradeLevel'));
    const student = role === 'student';

    if (!fullName) {
      setError('Bạn nhập họ và tên để tiếp tục nhé.');
      return;
    }
    if (student ? !/^\d{4,6}$/.test(password) : password.length < 6) {
      setError(student ? 'Bạn chọn mã PIN từ 4 đến 6 chữ số nhé.' : 'Thầy cô chọn mật khẩu có ít nhất 6 ký tự nhé.');
      return;
    }

    setPending(true);
    try {
      const result = student
        ? await registerStudent({
          fullName,
          pin: password,
          gradeLevel,
          avatarMascot: AUTH_MASCOTS.find((mascot) => mascot.id === fields.get('mascot'))?.icon,
        })
        : await registerTeacher({
          fullName,
          email: String(fields.get('email') ?? '').trim(),
          password,
          gradeLevel,
        });

      setUser(result.user);
      sound.playSuccess();
      router.replace(redirectPath || (student ? '/classroom' : '/classes'));
    } catch (cause) {
      setError(cause instanceof Error && cause.message !== 'Failed to fetch'
        ? cause.message
        : 'Chưa kết nối được. Bạn thử lại giúp Cú Bi nhé.');
      setPending(false);
    }
  }

  return { pending, error, setError, submit };
}
