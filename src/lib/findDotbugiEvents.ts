import { hasDotbugiMarker, MARKER_QUERY, type ExtendedProperties } from '@/lib/calendarMarker';
import { PRIMARY_EVENTS_URL, type GoogleCalendarEvent } from '@/lib/calendarUtils';

export interface ListedEvent {
  id: string;
  status?: string;
  summary?: string;
  description?: string;
  location?: string;
  colorId?: string;
  start?: { dateTime?: string; date?: string };
  end?: { dateTime?: string; date?: string };
  attendees?: unknown[];
  attendeesOmitted?: boolean;
  recurrence?: string[];
  recurringEventId?: string;
  extendedProperties?: ExtendedProperties;
}

export type FoundEvents = { tokenExpired: true } | { tokenExpired: false; marked: ListedEvent[]; older: ListedEvent[] };

const PAGE_SIZE = '2500';
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * 모든 페이지를 읽는다. 토큰이 만료됐으면 null.
 * 일부만 읽은 목록이 "없음"으로 보이지 않게 그 밖의 실패는 던진다.
 */
async function listAll(token: string, query: Record<string, string>): Promise<ListedEvent[] | null> {
  const events: ListedEvent[] = [];
  let pageToken: string | undefined;

  do {
    const url = new URL(PRIMARY_EVENTS_URL);
    // 반복 일정은 회차로 펼치지 않는다. 펼치면 회차마다 따로 지우게 된다
    url.search = new URLSearchParams({ ...query, singleEvents: 'false', maxResults: PAGE_SIZE }).toString();
    if (pageToken) url.searchParams.set('pageToken', pageToken);

    const response = await fetch(url.toString(), { headers: { Authorization: `Bearer ${token}` } });
    if (response.status === 401) return null;
    if (!response.ok) throw new Error(`events.list ${response.status}`);

    const data = await response.json();
    events.push(...(data.items ?? []));
    pageToken = data.nextPageToken;
  } while (pageToken);

  // 반복 일정의 취소된 회차는 showDeleted 없이도 내려온다
  return events.filter((event) => event.status !== 'cancelled');
}

export const matchKey = (event: Pick<ListedEvent, 'summary' | 'colorId' | 'start' | 'end'>) =>
  JSON.stringify([
    event.summary,
    event.colorId,
    new Date(event.start?.dateTime ?? '').getTime(),
    new Date(event.end?.dateTime ?? '').getTime(),
  ]);

/** 사용자가 손댄 흔적(반복·참석자·설명·장소)이 있으면 후보로도 올리지 않는다 */
export const isPlainEvent = (event: ListedEvent) =>
  !event.recurrence &&
  !event.recurringEventId &&
  !event.attendees?.length &&
  !event.attendeesOmitted &&
  !event.description &&
  !event.location;

/** 마커가 없던 버전이 만든 일정 후보. 저장된 할 일과 제목·색이 같고 시작·끝이 지금 또는 이전 버전의 값이어야 한다 */
async function findOlder(token: string, known: GoogleCalendarEvent[]): Promise<ListedEvent[] | null> {
  if (known.length === 0) return [];

  // 이미 옮긴 일정은 지금 시각에, 아직 옮기지 않은 일정은 이전 시각에 있다
  const shapes = known.flatMap((e) => [e, ...(e.older ?? []).map((times) => ({ ...e, ...times }))]);
  const times = shapes.flatMap((e) => [Date.parse(e.start.dateTime), Date.parse(e.end.dateTime)]);
  const events = await listAll(token, {
    // timeMin·timeMax 는 경계를 빼고 거르므로 하루씩 넓힌다
    timeMin: new Date(Math.min(...times) - DAY_MS).toISOString(),
    timeMax: new Date(Math.max(...times) + DAY_MS).toISOString(),
  });

  const keys = new Set(shapes.map(matchKey));
  return events && events.filter((e) => !hasDotbugiMarker(e) && isPlainEvent(e) && keys.has(matchKey(e)));
}

export async function findDotbugiEvents(token: string, known: GoogleCalendarEvent[]): Promise<FoundEvents> {
  const listed = await listAll(token, { privateExtendedProperty: MARKER_QUERY });
  if (!listed) return { tokenExpired: true };

  const older = await findOlder(token, known);
  if (!older) return { tokenExpired: true };

  const ids = new Set(listed.map((e) => e.id));
  // 서버 조건만 믿지 않고 마커를 다시 본다. 시리즈 본체가 있으면 바뀐 회차는 본체와 함께 지워진다
  const marked = listed.filter((e) => hasDotbugiMarker(e) && !ids.has(e.recurringEventId ?? ''));
  return { tokenExpired: false, marked, older };
}
