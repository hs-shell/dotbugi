import type { CourseKey, ScreenMessages, TaskKey } from './screenMessages';

export type DashboardView = 'list' | 'filter' | 'undated' | 'undatedFilter' | 'hide' | 'download';

export interface SceneTask {
  key: TaskKey;
  kind: 'vod' | 'assign' | 'quiz';
  course: CourseKey;
  /** 없으면 기한 없음 */
  time?: string;
  left?: keyof ScreenMessages['left'];
  isNew?: boolean;
}

export interface SceneGroup {
  day: keyof ScreenMessages['days'];
  /** 2026년 10월의 날짜 */
  date?: number;
  tasks: SceneTask[];
}

export interface Scene {
  groups: SceneGroup[];
  counts: { all: number; vod: number; assign: number; quiz: number };
  done: 'three' | 'one';
}

const TODAY: SceneGroup = {
  day: 'today',
  date: 14,
  tasks: [
    { key: 'erd', kind: 'assign', course: 'database', time: '22:00', left: 'erd', isNew: true },
    { key: 'week7', kind: 'vod', course: 'structures', time: '23:59', left: 'week7' },
  ],
};
const TOMORROW: SceneGroup = {
  day: 'tomorrow',
  date: 15,
  tasks: [{ key: 'binaryTree', kind: 'assign', course: 'structures', time: '18:00', left: 'binaryTree' }],
};
const DAY_AFTER: SceneGroup = {
  day: 'dayAfter',
  date: 16,
  tasks: [
    { key: 'processQuiz', kind: 'quiz', course: 'os', time: '12:00' },
    { key: 'scheduling', kind: 'assign', course: 'os', time: '23:59' },
  ],
};
const IN_SIX_DAYS: SceneGroup = {
  day: 'inSixDays',
  date: 20,
  tasks: [
    { key: 'week7', kind: 'vod', course: 'network', time: '23:59' },
    { key: 'socket', kind: 'assign', course: 'network', time: '23:59' },
  ],
};
const LATER: SceneGroup = {
  day: 'later',
  tasks: [{ key: 'memory', kind: 'assign', course: 'os', time: '10/23' }],
};
const UNDATED: SceneGroup = {
  day: 'undated',
  tasks: [{ key: 'references', kind: 'assign', course: 'database' }],
};

const ALL_COUNTS = { all: 9, vod: 2, assign: 6, quiz: 1 };
const FULL_LIST: Scene = { groups: [TODAY, TOMORROW, DAY_AFTER], counts: ALL_COUNTS, done: 'three' };

export const DASHBOARD_SCENES: Record<DashboardView, Scene> = {
  list: FULL_LIST,
  hide: FULL_LIST,
  download: FULL_LIST,
  filter: { groups: [DAY_AFTER, LATER], counts: { all: 3, vod: 0, assign: 2, quiz: 1 }, done: 'one' },
  undated: { groups: [IN_SIX_DAYS, LATER, UNDATED], counts: ALL_COUNTS, done: 'three' },
  undatedFilter: { groups: [TODAY, TOMORROW], counts: { ...ALL_COUNTS, all: 11, vod: 4 }, done: 'three' },
};
