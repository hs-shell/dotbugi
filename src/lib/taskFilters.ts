import { TASK_KINDS, type Task, type TaskKind } from '@/lib/dashboardTasks';

export type DueOption = 'dated' | 'undated';
export type StatusOption = 'todo' | 'done';

export interface TaskFilter {
  courses: string[];
  due: DueOption[];
  status: StatusOption[];
}

export const EMPTY_FILTER: TaskFilter = { courses: [], due: [], status: [] };

export function toggleOption<K extends keyof TaskFilter>(filter: TaskFilter, key: K, value: TaskFilter[K][number]) {
  const current = filter[key] as string[];
  const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
  return { ...filter, [key]: next };
}

export const hasFilter = (filter: TaskFilter) => filter.courses.length + filter.due.length + filter.status.length > 0;

/** 아무것도 고르지 않은 묶음은 거르지 않는다 */
const passes = <T>(selected: T[], value: T) => selected.length === 0 || selected.includes(value);

export const filterTasks = (tasks: Task[], filter: TaskFilter) =>
  tasks.filter(
    (task) =>
      passes(filter.courses, task.courseTitle) &&
      passes(filter.due, task.due ? 'dated' : 'undated') &&
      passes(filter.status, task.done ? 'done' : 'todo')
  );

export function searchTasks(tasks: Task[], query: string) {
  const term = query.trim().toLowerCase();
  if (!term) return tasks;
  const hit = (text: string) => text.toLowerCase().includes(term);
  return tasks.filter(
    (task) => hit(task.title) || hit(task.courseTitle) || hit(task.prof) || task.videos.some((v) => hit(v.title))
  );
}

/** '완료'만 골랐으면 완료 목록이 본 목록이 된다 */
export const isDoneOnly = (filter: TaskFilter) => filter.status.includes('done') && !filter.status.includes('todo');

/** 탭의 개수: 남은 일을 센다. '완료'만 골랐으면 완료한 일을 센다 */
export function countByKind(tasks: Task[], filter: TaskFilter): Record<TaskKind | 'all', number> {
  const counted = filterTasks(tasks, filter).filter((task) => !task.done || isDoneOnly(filter));
  const counts = { all: counted.length, vod: 0, assign: 0, quiz: 0 };
  for (const kind of TASK_KINDS) counts[kind] = counted.filter((task) => task.kind === kind).length;
  return counts;
}
