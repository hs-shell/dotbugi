import { useEffect, useState } from 'react';

const UNDO_MS = 5000;

/** 숨긴 직후 잠깐 되돌릴 수 있게 마지막으로 숨긴 주소를 들고 있는다 */
export function useUndoableHide(hideTasks: (urls: string[]) => void, unhideTask: (url: string) => void) {
  const [hidden, setHidden] = useState<string[] | null>(null);

  useEffect(() => {
    if (!hidden) return;
    const timer = setTimeout(() => setHidden(null), UNDO_MS);
    return () => clearTimeout(timer);
  }, [hidden]);

  return {
    canUndo: hidden !== null,
    hide: (urls: string[]) => {
      hideTasks(urls);
      setHidden(urls);
    },
    undo: () => {
      hidden?.forEach(unhideTask);
      setHidden(null);
    },
  };
}
