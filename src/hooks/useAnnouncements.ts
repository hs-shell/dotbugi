import { useEffect, useState } from 'react';

import { ANNOUNCEMENTS_KEY } from '@/lib/announcements';
import { loadDataFromStorage } from '@/lib/storage';
import type { Announcement } from '@/types';

/** 저장된 공지. 새로고침이나 다른 탭이 다시 저장하면 따라간다 */
export function useAnnouncements(): Announcement[] {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    const listener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      const change = changes[ANNOUNCEMENTS_KEY];
      if (change) setAnnouncements((change.newValue as Announcement[] | undefined) ?? []);
    };
    chrome.storage.onChanged.addListener(listener);
    loadDataFromStorage<Announcement[]>(ANNOUNCEMENTS_KEY, (stored) => setAnnouncements(stored ?? []));
    return () => chrome.storage.onChanged.removeListener(listener);
  }, []);

  return announcements;
}
