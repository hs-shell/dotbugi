import { TASK_KINDS, type Task, type TaskKind } from '@/lib/dashboardTasks';
import { dayOffset, isExpired, isInWeek, taskTone, WEEK_DAYS, type TaskTone } from '@/lib/dueStatus';

export interface WeekMark {
  kind: TaskKind;
  /** 완료한 것까지 센 개수 (아래 목록과 맞춘다) */
  count: number;
  /** 색은 남은 것을 따른다 */
  tone: TaskTone;
}

export interface WeekRow {
  course: string;
  cells: WeekMark[][];
}

/** 고른 날짜·과목. null 은 '전부' */
export interface WeekPick {
  day: number | null;
  course: string | null;
}

export const NO_PICK: WeekPick = { day: null, course: null };

/** 고른 곳을 다시 누르면 선택이 풀려 이번 주 전체가 나온다 */
export const togglePick = (prev: WeekPick, next: WeekPick): WeekPick =>
  prev.day === next.day && prev.course === next.course ? NO_PICK : next;

function toMarks(tasks: Task[], now: Date): WeekMark[] {
  return TASK_KINDS.flatMap((kind) => {
    const same = tasks.filter((task) => task.kind === kind);
    if (same.length === 0) return [];
    const tones = same.map((task) => taskTone(task, now));
    const tone: TaskTone = tones.includes('soon') ? 'soon' : tones.includes('left') ? 'left' : 'done';
    return [{ kind, count: same.length, tone }];
  });
}

export function buildWeekRows(tasks: Task[], courses: string[], now: Date): WeekRow[] {
  return courses.map((course) => ({
    course,
    cells: Array.from({ length: WEEK_DAYS }, (_, day) =>
      toMarks(
        tasks.filter((task) => task.courseTitle === course && dayOffset(task, now) === day),
        now
      )
    ),
  }));
}

/** 표 아래 목록: 이번 주에서 고른 날짜·과목의 일. 남은 것 먼저 */
export function pickWeekTasks(tasks: Task[], pick: WeekPick, now: Date): Task[] {
  return tasks
    .filter((task) => {
      const offset = dayOffset(task, now);
      if (!isInWeek(offset)) return false;
      return (pick.day === null || offset === pick.day) && (pick.course === null || task.courseTitle === pick.course);
    })
    .sort((a, b) => Number(a.done) - Number(b.done));
}

/** 표에 담기지 않는 남은 일의 개수 */
export function countOutOfWeek(tasks: Task[], now: Date) {
  const rest = { expired: 0, later: 0, undated: 0 };
  for (const task of tasks) {
    const offset = dayOffset(task, now);
    if (task.done || isInWeek(offset)) continue;
    if (offset === null) rest.undated += 1;
    else if (isExpired(task, now)) rest.expired += 1;
    else rest.later += 1;
  }
  return rest;
}
