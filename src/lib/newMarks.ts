import { isAttended } from '@/lib/attendance';
import type { Task } from '@/lib/dashboardTasks';

export const SEEN_TASKS_KEY = 'seenTasks';

/** 과목별로 대시보드에서 본 항목 주소. 키는 그때 추적하던 과목이다 */
export type SeenTasks = Record<string, string[]>;

/** 지금 불러와 둔 것. 숨긴 항목과 꺼 둔 기한 없는 강의도 본 것으로 치려고 거르기 전 목록을 담는다 */
export interface SeenSource {
  trackedIds: string[];
  /** 추가하는 중이라 아직 항목이 없는 과목 */
  pendingIds: Set<string>;
  items: { courseId: string; url: string }[];
}

export function isNewTask(task: Task, seen: SeenTasks | null): boolean {
  // 기록에 없는 과목은 전부 새것이라 표시하지 않는다
  const urls = seen?.[task.courseId];
  if (!urls || task.done) return false;
  const candidates =
    task.kind === 'vod' ? task.videos.filter((v) => !isAttended(v.isAttendance)).map((v) => v.url) : task.urls;
  return candidates.some((url) => !urls.includes(url));
}

/** 요청 하나가 실패해 잠깐 사라진 항목이 새것이 되지 않도록, 본 주소는 추적을 끈 과목의 것만 버린다 */
export function mergeSeen(stored: SeenTasks | null, { trackedIds, pendingIds, items }: SeenSource): SeenTasks {
  return Object.fromEntries(
    trackedIds
      .filter((id) => stored?.[id] || !pendingIds.has(id))
      .map((id) => [
        id,
        [...new Set([...(stored?.[id] ?? []), ...items.filter((i) => i.courseId === id).map((i) => i.url)])],
      ])
  );
}
