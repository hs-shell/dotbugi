import { convertCalendarEventsToGoogleEvents } from '@/lib/calendarUtils';
import { dueDateItemToEvent } from '@/lib/transformCalendarEvents';
import type { Assign } from '@/types';

export const storedAssign: Assign = {
  courseId: '1',
  courseTitle: 'Databases',
  prof: 'P',
  subject: 'Week 1',
  title: 'SQL',
  url: 'https://learn.hansung.ac.kr/mod/assign/view.php?id=1',
  dueDate: '2026-09-11 22:00:00',
  isSubmit: true,
};

/** 마커가 생기기 전 버전이 storedAssign 으로 만든 모습 */
export function unmarkedEvent(id: string, changes: object = {}) {
  const [{ summary, colorId, start }] = convertCalendarEventsToGoogleEvents([
    dueDateItemToEvent(storedAssign, 'assign'),
  ]);
  // 그 버전들은 마감 시각 대신 그날 0시에 넣었다
  const midnight = { ...start, dateTime: new Date(2026, 8, 11).toISOString() };
  return { id, status: 'confirmed', summary, colorId, start: midnight, end: midnight, ...changes };
}

export const markedEvent = (id: string, changes: object = {}) => ({
  ...unmarkedEvent(id),
  extendedProperties: { private: { dotbugi: '1', dotbugiId: id } },
  ...changes,
});

export const reply = (status: number, body: unknown = {}) =>
  ({ status, ok: status >= 200 && status < 300, json: async () => body }) as Response;
