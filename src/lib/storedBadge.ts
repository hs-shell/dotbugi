import { countTasks } from '@/lib/countTasks';
import { toTasks } from '@/lib/dashboardTasks';
import { filterItemsForDisplay, filterVodsForDisplay } from '@/lib/displayFilter';
import type { TaskTone } from '@/lib/dueStatus';
import { triggerBadge } from '@/popover/dashboard/new/triggerBadge';
import type { Assign, Quiz, Vod } from '@/types';

export const BADGE_STORAGE_KEYS = [
  'vod',
  'assign',
  'quiz',
  'trackedCourseIds',
  'hiddenTaskUrls',
  'showUndatedVods',
  'lastRequestTime',
];

/** 대시보드를 띄우지 않고 저장 데이터만으로 만드는 개수 배지. 규칙은 돋부기 버튼의 배지와 같다 */
export function storedBadge(stored: Record<string, unknown>, now: Date): { count: number; tone: TaskTone } | null {
  const tracked = new Set((stored.trackedCourseIds as string[] | undefined) ?? []);
  const hidden = new Set((stored.hiddenTaskUrls as string[] | undefined) ?? []);
  const shown = <T extends { courseId: string; url: string }>(items: unknown) =>
    ((items as T[] | undefined) ?? []).filter((item) => tracked.has(item.courseId) && !hidden.has(item.url));

  const allVods = filterVodsForDisplay(shown<Vod>(stored.vod));
  const dated = allVods.filter((v) => v.range !== null);
  const undated = stored.showUndatedVods === true ? allVods.filter((v) => v.range === null) : [];
  const vods = [...dated, ...undated];
  const assigns = filterItemsForDisplay(shown<Assign>(stored.assign));
  const quizzes = filterItemsForDisplay(shown<Quiz>(stored.quiz));
  const count = countTasks(dated, assigns, quizzes) + toTasks(undated, [], []).filter((task) => !task.done).length;
  const refreshTime = stored.lastRequestTime ? Number(stored.lastRequestTime) : null;

  const badge = triggerBadge({ vods, assigns, quizzes, taskCount: count, isPending: false, refreshTime }, now);
  return badge && { count, tone: badge.tone };
}
