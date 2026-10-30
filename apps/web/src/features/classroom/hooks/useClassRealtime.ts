'use client';

import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { getRealtimeOrigin, getStoredToken } from '@/lib/api';

export function useClassRealtime(rooms: string[], event: 'student_join_request' | 'approval_result', refresh: () => void) {
  const refreshRef = useRef(refresh);
  useEffect(() => { refreshRef.current = refresh; }, [refresh]);
  const roomKey = JSON.stringify([...rooms].sort());

  useEffect(() => {
    const roomList: string[] = JSON.parse(roomKey);
    const token = getStoredToken();
    if (!token || !roomList.length) return;
    const socket = io(getRealtimeOrigin(), { auth: { token } });
    socket.on('connect', () => {
      roomList.forEach((roomId) => socket.emit('join_room', { roomId }));
      refreshRef.current();
    });
    socket.on('joined', () => refreshRef.current());
    socket.on(event, () => refreshRef.current());
    return () => { socket.disconnect(); };
  }, [roomKey, event]);
}
