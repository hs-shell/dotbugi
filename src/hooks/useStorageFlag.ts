import { useEffect, useState } from 'react';

/** 켜고 끄는 설정값. 저장된 적이 없으면 fallback, 읽기 전에는 false */
export function useStorageFlag(key: string, fallback: boolean): boolean {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const show = (value: unknown) => setOn(typeof value === 'boolean' ? value : fallback);
    const listener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (changes[key]) show(changes[key].newValue);
    };
    chrome.storage.onChanged.addListener(listener);
    chrome.storage.local.get([key], (result) => show(result?.[key]));
    return () => chrome.storage.onChanged.removeListener(listener);
  }, [key, fallback]);

  return on;
}
