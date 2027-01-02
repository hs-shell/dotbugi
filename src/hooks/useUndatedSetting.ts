import { useEffect, useState } from 'react';

import { loadShowUndated, SHOW_UNDATED_KEY } from '@/lib/undatedSetting';

/** 기한 없는 강의 표시 설정. 읽기 전에는 기본값(끔) */
export function useUndatedSetting(): boolean {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let changed = false;
    const listener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (!changes[SHOW_UNDATED_KEY]) return;
      changed = true;
      setShow(changes[SHOW_UNDATED_KEY].newValue === true);
    };
    chrome.storage.onChanged.addListener(listener);
    // 읽는 사이에 바뀐 값을 예전 값으로 덮지 않는다
    loadShowUndated().then((loaded) => {
      if (!changed) setShow(loaded);
    });
    return () => chrome.storage.onChanged.removeListener(listener);
  }, []);

  return show;
}
