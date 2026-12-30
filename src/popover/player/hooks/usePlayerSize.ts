import { useEffect, useState } from 'react';

import { DEFAULT_VIDEO_WIDTH, PLAYER_VIDEO_WIDTH_KEY } from '@/lib/playerSize';
import { loadDataFromStorage, saveDataToStorage } from '@/lib/storage';

/** 끌어서 정한 영상 폭. 다음에 열 때도 유지한다 */
export function usePlayerSize() {
  const [videoWidth, setVideoWidth] = useState(DEFAULT_VIDEO_WIDTH);

  useEffect(() => {
    loadDataFromStorage<number>(PLAYER_VIDEO_WIDTH_KEY, (saved) => {
      if (saved) setVideoWidth(saved);
    });
  }, []);

  return { videoWidth, setVideoWidth, saveVideoWidth: () => saveDataToStorage(PLAYER_VIDEO_WIDTH_KEY, videoWidth) };
}
