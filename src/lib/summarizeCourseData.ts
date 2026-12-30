import { Vod } from '@/types';
import { makeVodGroupKey } from '@/lib/generateKey';
import { isAttended } from '@/lib/utils';

export type CardData = {
  done: number;
  total: number;
};

export function summarizeVods(vods: Vod[]): CardData {
  const groups: Record<string, Vod[]> = {};
  for (const vod of vods) {
    // 기한 없는 강의는 요약에 넣지 않는다
    if (vod.range === null) continue;
    const key = makeVodGroupKey(vod.courseId, vod.subject, vod.range);
    (groups[key] ??= []).push(vod);
  }
  const groupList = Object.values(groups);
  const done = groupList.filter((g) => isAttended(g[0].weeklyAttendance)).length;
  return { done, total: groupList.length };
}
