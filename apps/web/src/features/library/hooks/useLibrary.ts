'use client';

import { useCallback, useEffect, useState } from 'react';
import { CreateLibraryItemDto, LibraryItem } from '@kid-elearning/types';
import { createLibraryItem, getMyLibraryItems, getPublicLibraryItems, toggleLibraryItemVisibility, updateLibraryItem } from '@/lib/api';

export function useLibrary() {
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [own, shared] = await Promise.all([getMyLibraryItems(), getPublicLibraryItems()]);
      setItems(Array.from(new Map([...own, ...shared].map((item) => [item.id, item])).values()));
    } catch { setError('Chưa tải được thư viện. Bạn hãy thử lại nhé.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const save = async (dto: CreateLibraryItemDto, itemId?: string) => {
    setSaving(true);
    try {
      const item = itemId ? await updateLibraryItem(itemId, dto) : await createLibraryItem(dto);
      setItems((previous) => [item, ...previous.filter((other) => other.id !== item.id)]);
    } finally { setSaving(false); }
  };
  const toggle = async (id: string) => {
    setError('');
    try {
      const item = await toggleLibraryItemVisibility(id);
      setItems((previous) => previous.map((other) => other.id === id ? item : other));
    } catch { setError('Chưa đổi được quyền chia sẻ. Bạn hãy thử lại nhé.'); }
  };
  return { items, loading, saving, error, load, save, toggle };
}
