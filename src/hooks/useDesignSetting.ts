import { useEffect, useState } from 'react';

import { DESIGN_KEY, loadDesign, toDesign, type Design } from '@/lib/designSetting';

/** 화면 디자인 설정. 읽기 전에는 null */
export function useDesignSetting(): Design | null {
  const [design, setDesign] = useState<Design | null>(null);

  useEffect(() => {
    let changed = false;
    const listener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (!changes[DESIGN_KEY]) return;
      changed = true;
      setDesign(toDesign(changes[DESIGN_KEY].newValue));
    };
    chrome.storage.onChanged.addListener(listener);
    // 읽는 사이에 바뀐 값을 예전 값으로 덮지 않는다
    loadDesign().then((loaded) => {
      if (!changed) setDesign(loaded);
    });
    return () => chrome.storage.onChanged.removeListener(listener);
  }, []);

  return design;
}
