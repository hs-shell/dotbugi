import { useEffect, useState } from 'react';

import { clampPlayerSize, DEFAULT_PLAYER_SIZE, PLAYER_SIZE_KEY, type PlayerSize } from '@/lib/playerSize';
import { loadDataFromStorage, saveDataToStorage } from '@/lib/storage';

/** 끌어서 정한 창 크기. 다음에 열 때도 유지한다 */
export function usePlayerSize() {
  const [size, setSize] = useState(DEFAULT_PLAYER_SIZE);

  useEffect(() => {
    loadDataFromStorage<PlayerSize>(PLAYER_SIZE_KEY, (saved) => {
      if (saved) setSize(saved);
    });
  }, []);

  return {
    size,
    resize: (next: Partial<PlayerSize>) => setSize((prev) => clampPlayerSize({ ...prev, ...next })),
    saveSize: () => saveDataToStorage(PLAYER_SIZE_KEY, size),
  };
}
