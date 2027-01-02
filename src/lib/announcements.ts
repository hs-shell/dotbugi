import { differenceInCalendarDays } from 'date-fns';

import { loadDataFromStorage, saveDataToStorage } from '@/lib/storage';
import type { Announcement } from '@/types';

export const ANNOUNCEMENTS_KEY = 'announcements';
export const SHOW_ANNOUNCEMENTS_KEY = 'showAnnouncements';

const RECENT_DAYS = 7;

export function saveShowAnnouncements(show: boolean): void {
  chrome.storage.local.set({ [SHOW_ANNOUNCEMENTS_KEY]: show });
}

/** 새로 읽은 과목의 공지만 바꿔 저장한다. keep 이 아닌 과목은 남기지 않는다 */
export function storeAnnouncements(
  fresh: Announcement[],
  refreshedIds: Set<string>,
  keep: (courseId: string) => boolean = () => true
): void {
  loadDataFromStorage<Announcement[]>(ANNOUNCEMENTS_KEY, (stored) =>
    saveDataToStorage(
      ANNOUNCEMENTS_KEY,
      [...(stored ?? []).filter((a) => !refreshedIds.has(a.courseId)), ...fresh].filter((a) => keep(a.courseId))
    )
  );
}

/** 며칠 전 공지인지. 시간대가 달라 내일 날짜로 보이면 오늘로 친다 */
export const announcementAge = (announcement: Announcement, now: Date): number =>
  Math.max(0, differenceInCalendarDays(now, new Date(`${announcement.date}T00:00:00`)));

/** 오늘을 포함한 최근 7일의 공지. 새 것부터 */
export const recentAnnouncements = (announcements: Announcement[], now: Date): Announcement[] =>
  announcements.filter((a) => announcementAge(a, now) < RECENT_DAYS).sort((a, b) => b.date.localeCompare(a.date));
