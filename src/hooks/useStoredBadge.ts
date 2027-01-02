import { useEffect, useState } from 'react';

import { BADGE_STORAGE_KEYS, storedBadge } from '@/lib/storedBadge';

/** 저장 데이터를 따라가는 개수 배지. 읽기만 하고 LMS 는 조회하지 않는다 */
export function useStoredBadge() {
  const [badge, setBadge] = useState<ReturnType<typeof storedBadge>>(null);

  useEffect(() => {
    let cancelled = false;
    const read = () =>
      chrome.storage.local.get(BADGE_STORAGE_KEYS, (result) => {
        if (!cancelled) setBadge(storedBadge(result ?? {}, new Date()));
      });
    const listener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (BADGE_STORAGE_KEYS.some((key) => key in changes)) read();
    };
    chrome.storage.onChanged.addListener(listener);
    // 마감이 지난 항목은 저장값이 그대로여도 다시 셀 때 빠진다
    document.addEventListener('visibilitychange', read);
    read();
    return () => {
      cancelled = true;
      chrome.storage.onChanged.removeListener(listener);
      document.removeEventListener('visibilitychange', read);
    };
  }, []);

  return badge;
}
