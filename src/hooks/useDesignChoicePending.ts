import { useEffect, useState } from 'react';

import { DESIGN_CHOICE_KEY, loadDesignChoicePending } from '@/lib/designChoice';

/** 디자인을 골라야 하는지와 고른 뒤 바로 닫는 함수. 다른 탭에서 고른 것도 따라간다 */
export function useDesignChoicePending(): [boolean, () => void] {
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    let changed = false;
    const listener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (!changes[DESIGN_CHOICE_KEY]) return;
      changed = true;
      setIsPending(changes[DESIGN_CHOICE_KEY].newValue === true);
    };
    chrome.storage.onChanged.addListener(listener);
    // 읽는 사이에 바뀐 값을 예전 값으로 덮지 않는다
    loadDesignChoicePending().then((loaded) => {
      if (!changed) setIsPending(loaded);
    });
    return () => chrome.storage.onChanged.removeListener(listener);
  }, []);

  return [isPending, () => setIsPending(false)];
}
