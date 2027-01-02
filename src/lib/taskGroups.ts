import type { Task } from '@/lib/dashboardTasks';
import { dayOffset, isExpired, WEEK_DAYS } from '@/lib/dueStatus';

/** 지난 마감 / 오늘부터 6일 뒤까지(0~6) / 그 이후 / 기한 없음 */
export type GroupKey = 'expired' | number | 'later' | 'undated';

export interface TaskGroup {
  key: GroupKey;
  tasks: Task[];
}

function groupKey(task: Task, now: Date): GroupKey {
  const offset = dayOffset(task, now);
  if (offset === null) return 'undated';
  // 대시보드를 열어 둔 사이 마감이 지난 항목도 사라지지 않게 따로 모은다
  if (isExpired(task, now) || offset < 0) return 'expired';
  return offset < WEEK_DAYS ? offset : 'later';
}

/** 마감순으로 정렬된 목록을 날짜별로 묶는다. 입력 순서가 묶음 순서가 된다 */
export function groupByDeadline(tasks: Task[], now: Date): TaskGroup[] {
  const groups = new Map<GroupKey, Task[]>();
  for (const task of tasks) {
    const key = groupKey(task, now);
    groups.set(key, [...(groups.get(key) ?? []), task]);
  }
  return [...groups].map(([key, items]) => ({ key, tasks: items }));
}
