import type { Vod } from '@/types';

function parseTimeToSeconds(time: string): number {
  const parts = time.split(':').map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return 0;
}

/** 출석에 필요한 시간 중 본 비율(0~100). 보기 전이거나 시간 정보가 없으면 null */
export function watchPercent({ watchedTime, requiredTime }: Vod): number | null {
  if (!watchedTime || !requiredTime) return null;
  const watched = parseTimeToSeconds(watchedTime);
  const required = parseTimeToSeconds(requiredTime);
  if (!(watched > 0 && required > 0)) return null;
  return Math.min(100, Math.round((watched / required) * 100));
}
