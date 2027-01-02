import { convertCalendarEventsToGoogleEvents, type GoogleCalendarEvent } from '@/lib/calendarUtils';
import { loadDataFromStorage } from '@/lib/storage';
import { dueDateItemToEvent, vodGroupsToEvents } from '@/lib/transformCalendarEvents';
import type { Assign, Quiz, Vod } from '@/types';

const load = <T>(key: string) =>
  new Promise<T[]>((resolve) => loadDataFromStorage<T[]>(key, (data) => resolve(data ?? [])));

/** 저장된 할 일 전부(숨김·완료·지난 것 포함)를 동기화가 만드는 일정 모양으로 바꾼다 */
export async function loadStoredCalendarEvents(): Promise<GoogleCalendarEvent[]> {
  const [vods, assigns, quizzes] = await Promise.all([load<Vod>('vod'), load<Assign>('assign'), load<Quiz>('quiz')]);
  return convertCalendarEventsToGoogleEvents([
    ...vodGroupsToEvents(vods),
    ...assigns.map((a) => dueDateItemToEvent(a, 'assign')),
    ...quizzes.map((q) => dueDateItemToEvent(q, 'quiz')),
  ]);
}
