import { TASK_KINDS, type Task, type TaskKind } from '@/lib/dashboardTasks';
import { dayOffset, taskTone, WEEK_DAYS, type TaskTone } from '@/lib/dueStatus';

/** 표에 잇는 최대 주 수. 마감이 몇 년 뒤인 항목 하나로 표가 끝없이 길어지지 않게 한 학기로 막는다 */
export const MAX_WEEKS = 16;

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

const samePick = (a: WeekPick, b: WeekPick) => a.day === b.day && a.course === b.course;

/** 고른 곳을 다시 누르면 선택이 풀린다 */
export const togglePick = (prev: WeekPick, next: WeekPick): WeekPick => (samePick(prev, next) ? NO_PICK : next);

export function isPicked(task: Task, pick: WeekPick, now: Date): boolean {
  if (samePick(pick, NO_PICK)) return false;
  return (
    (pick.day === null || dayOffset(task, now) === pick.day) &&
    (pick.course === null || task.courseTitle === pick.course)
  );
}

/** 마지막 할 일이 있는 주까지의 주 수. 할 일이 없어도 이번 주는 보인다 */
export function countWeeks(tasks: Task[], now: Date): number {
  const weeks = tasks.map((task) => Math.floor((dayOffset(task, now) ?? 0) / WEEK_DAYS) + 1);
  return Math.min(
    MAX_WEEKS,
    weeks.reduce((a, b) => Math.max(a, b), 1)
  );
}

function toMarks(tasks: Task[], now: Date): WeekMark[] {
  return TASK_KINDS.flatMap((kind) => {
    const same = tasks.filter((task) => task.kind === kind);
    if (same.length === 0) return [];
    const tones = same.map((task) => taskTone(task, now));
    const tone: TaskTone = tones.includes('soon') ? 'soon' : tones.includes('left') ? 'left' : 'done';
    return [{ kind, count: same.length, tone }];
  });
}

export function buildWeekRows(tasks: Task[], courses: string[], now: Date, weeks: number): WeekRow[] {
  return courses.map((course) => ({
    course,
    cells: Array.from({ length: weeks * WEEK_DAYS }, (_, day) =>
      toMarks(
        tasks.filter((task) => task.courseTitle === course && dayOffset(task, now) === day),
        now
      )
    ),
  }));
}

/** 숫자는 이번 주가 0 인 주 번호. later 는 표에 잇지 못한 먼 마감 */
export type WeekKey = number | 'later' | 'undated' | 'expired';

export interface WeekSection {
  key: WeekKey;
  tasks: Task[];
}

/** 표 아래 목록. 할 일이 없는 주도 옮겨 갈 자리로 남기고, 날짜순으로 남은 것을 먼저 둔다 */
export function groupByWeek(tasks: Task[], now: Date, weeks: number): WeekSection[] {
  const inWeeks: Task[][] = Array.from({ length: weeks }, () => []);
  const rest = { later: [] as Task[], undated: [] as Task[], expired: [] as Task[] };
  const day = (task: Task) => dayOffset(task, now) ?? 0;
  const sorted = [...tasks].sort((a, b) => day(a) - day(b) || Number(a.done) - Number(b.done));

  for (const task of sorted) {
    const offset = dayOffset(task, now);
    if (offset !== null && offset >= 0) (inWeeks[Math.floor(offset / WEEK_DAYS)] ?? rest.later).push(task);
    // 이미 끝낸 지난 일은 목록 보기의 '완료'에만 둔다
    else if (!task.done) (offset === null ? rest.undated : rest.expired).push(task);
  }
  return [
    ...inWeeks.map((items, key) => ({ key, tasks: items })),
    ...(['later', 'undated', 'expired'] as const)
      .map((key) => ({ key, tasks: rest[key] }))
      .filter((section) => section.tasks.length > 0),
  ];
}
