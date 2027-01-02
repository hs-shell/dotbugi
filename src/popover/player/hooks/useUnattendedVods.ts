import { useCallback, useEffect, useRef, useState } from 'react';

import type { Vod } from '@/types';
import { makeVodKey } from '@/lib/generateKey';
import { isLmsUrl, urlOriginForLog } from '@/lib/lmsUrl';
import { logger } from '@/lib/logger';
import { loadDataFromStorage } from '@/lib/storage';
import { loadShowUndated, SHOW_UNDATED_KEY } from '@/lib/undatedSetting';
import { isAttended, isCurrentDateInRange } from '@/lib/utils';

const skipPlayerFilter = !!import.meta.env.VITE_MOCK_COURSES;
const usePureMock = !!import.meta.env.VITE_MOCK && !import.meta.env.VITE_MOCK_COURSES;

/** 플레이어 iframe 에 LMS 출처만 띄운다. 걸러낸 항목은 디버깅용으로 출처만 남긴다 */
function isPlayableUrl(url: string): boolean {
  if (isLmsUrl(url)) return true;
  logger.player.warn('LMS 출처가 아닌 영상을 플레이어 목록에서 제외:', urlOriginForLog(url));
  return false;
}

/** 스토리지에서 미시청 영상을 읽어 onLoad 로 넘긴다 (비동기 콜백이라 effect 에서 불러도 렌더 중 setState 가 아니다) */
async function readUnattendedVods(onLoad: (vods: Vod[]) => void): Promise<void> {
  if (usePureMock) {
    const { mockPlayerVodIds } = await import('@/mocks/mockData');
    const BASE = 'https://learn.hansung.ac.kr/mod/vod/view.php?id=';
    onLoad(
      mockPlayerVodIds.map((id, i) => ({
        courseId: 'mock',
        courseTitle: 'Player Test',
        prof: '',
        week: i + 1,
        subject: `${i + 1}주차`,
        title: `VOD-${id}`,
        url: `${BASE}${id}`,
        range: null,
        length: '00:00',
        isAttendance: 'X',
        weeklyAttendance: 'X',
      }))
    );
    return;
  }
  const showUndated = await loadShowUndated();
  loadDataFromStorage<Vod[]>('vod', (data) => {
    if (!data) return onLoad([]);
    loadDataFromStorage<string[]>('hiddenTaskUrls', (hiddenUrls) => {
      const hidden = new Set(hiddenUrls ?? []);
      const playable = data.filter(
        (vod) =>
          !hidden.has(vod.url) &&
          (vod.range === null ? showUndated : skipPlayerFilter || isCurrentDateInRange(vod.range)) &&
          (skipPlayerFilter || !isAttended(vod.isAttendance)) &&
          isPlayableUrl(vod.url)
      );
      // 기한 없는 영상은 기한 있는 영상을 모두 본 뒤에 (각 묶음 안의 순서는 그대로)
      onLoad(playable.sort((a, b) => Number(a.range === null) - Number(b.range === null)));
    });
  });
}

/** 새로 읽은 목록에 추가된 영상이 없으면 사용자가 바꾼 순서를 유지한다 */
function keepOrder(prev: Vod[], loaded: Vod[]): Vod[] {
  const order = new Map(prev.map((vod, i) => [makeVodKey(vod.courseId, vod.url), i]));
  const indexOf = (vod: Vod) => order.get(makeVodKey(vod.courseId, vod.url)) ?? -1;
  return loaded.some((vod) => indexOf(vod) < 0) ? loaded : [...loaded].sort((a, b) => indexOf(a) - indexOf(b));
}

/** 플레이어에 띄울 미시청 영상 목록. 로드는 마운트, 팝오버 열기(호출 측), 스토리지 변경 이벤트에서 일어난다. */
export function useUnattendedVods(isPlaying: boolean) {
  const [vods, setVods] = useState<Vod[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // 재생 중에는 목록을 바꾸지 않으므로, 그동안 저장된 변경이 있었는지 기억한다
  const missedChangeRef = useRef(false);

  const loadUnattendedVods = useCallback(
    () => readUnattendedVods((loaded) => setVods((prev) => keepOrder(prev, loaded))),
    []
  );

  // 첫 열기 때 "영상 없음" 이 먼저 보이지 않도록 마운트 시 미리 불러 둔다
  useEffect(() => {
    readUnattendedVods((loaded) => {
      setVods(loaded);
      setIsLoaded(true);
    });
  }, []);

  // Dashboard에서 새로고침 시 storage 변경을 감지해서 player 목록 갱신
  useEffect(() => {
    const listener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (!changes.vod && !changes.hiddenTaskUrls && !changes[SHOW_UNDATED_KEY]) return;
      if (isPlaying) missedChangeRef.current = true;
      else loadUnattendedVods();
    };
    if (!isPlaying && missedChangeRef.current) {
      missedChangeRef.current = false;
      loadUnattendedVods();
    }
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, [loadUnattendedVods, isPlaying]);

  return { vods, setVods, isLoaded, loadUnattendedVods };
}
