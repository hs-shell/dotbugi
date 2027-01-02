import type { CalendarMove, GoogleCalendarEvent } from '@/lib/calendarUtils';
import { isPlainEvent, matchKey, type ListedEvent } from '@/lib/findDotbugiEvents';

const eventKey = (event: Pick<ListedEvent, 'summary' | 'start' | 'end'>) =>
  `${(event.summary || '').trim().toLowerCase()}|${new Date(event.start?.dateTime || event.start?.date || '').getTime()}|${new Date(event.end?.dateTime || event.end?.date || '').getTime()}`;

/** 캘린더에 없는 일정을 새로 추가할 것과, 이전 버전이 넣은 일정을 옮길 것으로 나눈다. 지우는 일은 없다 */
export function planCalendarSync(wanted: GoogleCalendarEvent[], existing: ListedEvent[]) {
  const existingKeys = new Set(existing.map(eventKey));
  const wantedKeys = new Set(wanted.map(eventKey));
  // 다른 할 일의 일정 자리에 이미 맞는 것은 가져다 옮기지 않는다. 옮기면 다음 동기화에서 다시 추가된다
  const movable = existing.filter((e) => isPlainEvent(e) && !wantedKeys.has(eventKey(e)));

  const adds: GoogleCalendarEvent[] = [];
  const moves: CalendarMove[] = [];
  for (const event of wanted.filter((e) => !existingKeys.has(eventKey(e)))) {
    const olderKeys = new Set(event.older?.map((times) => matchKey({ ...event, ...times })));
    const index = movable.findIndex((e) => olderKeys.has(matchKey(e)));
    if (index < 0) {
      adds.push(event);
    } else {
      // 한 번 옮긴 일정은 다시 고르지 않는다
      const [{ id }] = movable.splice(index, 1);
      moves.push({ id, start: event.start, end: event.end });
    }
  }
  return { adds, moves };
}
