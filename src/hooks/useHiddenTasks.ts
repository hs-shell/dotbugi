import { useState, useEffect, useCallback, useRef } from 'react';
import { saveDataToStorage, loadDataFromStorage } from '@/lib/storage';

const STORAGE_KEY = 'hiddenTaskUrls';

export function useHiddenTasks() {
  const [hiddenUrls, setHiddenUrls] = useState<Set<string>>(new Set());
  // 읽기-쓰기가 겹치면 앞선 변경을 잃으므로 한 번에 하나씩 처리한다
  const writeQueueRef = useRef(Promise.resolve());

  useEffect(() => {
    loadDataFromStorage<string[]>(STORAGE_KEY, (data) => {
      if (data) setHiddenUrls(new Set(data));
    });
  }, []);

  // 다른 컨텍스트(다른 탭·패널)의 숨김 변경을 따라간다
  useEffect(() => {
    const listener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (!changes[STORAGE_KEY]) return;
      setHiddenUrls(new Set((changes[STORAGE_KEY].newValue as string[] | undefined) ?? []));
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, []);

  // 화면은 바로 바꾸고, 저장소에는 지금 저장된 목록에 이번 변경만 적용해 다른 컨텍스트의 변경을 덮어쓰지 않는다
  const update = useCallback((change: (urls: Set<string>) => void) => {
    const apply = (urls: Iterable<string>) => {
      const next = new Set(urls);
      change(next);
      return next;
    };
    setHiddenUrls(apply);
    writeQueueRef.current = writeQueueRef.current.then(
      () =>
        new Promise<void>((resolve) =>
          loadDataFromStorage<string[]>(STORAGE_KEY, (stored) => {
            saveDataToStorage(STORAGE_KEY, Array.from(apply(stored ?? [])));
            resolve();
          })
        )
    );
  }, []);

  const hideTask = useCallback((url: string) => update((urls) => urls.add(url)), [update]);

  const hideTasks = useCallback((added: string[]) => update((urls) => added.forEach((url) => urls.add(url))), [update]);

  const unhideTask = useCallback((url: string) => update((urls) => urls.delete(url)), [update]);

  const isHidden = useCallback((url: string) => hiddenUrls.has(url), [hiddenUrls]);

  return { hiddenUrls, hideTask, hideTasks, unhideTask, isHidden };
}
