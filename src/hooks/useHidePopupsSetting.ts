import { useEffect, useState } from 'react';

import { HIDE_POPUPS_KEY, toHidePopups } from '@/lib/hidePopupsSetting';

/** LMS 팝업 숨기기 설정. 읽기 전에는 기본값(끔) */
export function useHidePopupsSetting(): boolean {
  const [hide, setHide] = useState(false);

  useEffect(() => {
    const listener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (changes[HIDE_POPUPS_KEY]) setHide(toHidePopups(changes[HIDE_POPUPS_KEY].newValue));
    };
    chrome.storage.onChanged.addListener(listener);
    chrome.storage.local.get([HIDE_POPUPS_KEY], (result) => setHide(toHidePopups(result?.[HIDE_POPUPS_KEY])));
    return () => chrome.storage.onChanged.removeListener(listener);
  }, []);

  return hide;
}
