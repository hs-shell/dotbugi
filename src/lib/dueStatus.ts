import { differenceInCalendarDays } from 'date-fns';

import type { Task } from '@/lib/dashboardTasks';

export const WEEK_DAYS = 7;

const MS_PER_DAY = 1000 * 60 * 60 * 24;

/** 색은 상태만 나타낸다: 완료 / 24시간 안 / 그 밖 */
export type TaskTone = 'done' | 'soon' | 'left';

export const isExpired = (task: Task, now: Date) => !task.done && task.due !== null && task.due <= now;

export function taskTone(task: Task, now: Date): TaskTone {
  if (task.done) return 'done';
  if (!task.due) return 'left';
  const left = task.due.getTime() - now.getTime();
  return left > 0 && left < MS_PER_DAY ? 'soon' : 'left';
}

/** 오늘부터 마감일까지의 날짜 차이. 기한이 없으면 null */
export const dayOffset = (task: Task, now: Date) => (task.due ? differenceInCalendarDays(task.due, now) : null);

export const isInWeek = (offset: number | null): offset is number =>
  offset !== null && offset >= 0 && offset < WEEK_DAYS;
