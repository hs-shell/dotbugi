import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useCalendarConnection } from '@/hooks/useCalendarConnection';
import { useNotifications } from '@/hooks/useNotifications';
import type { Assign, Vod } from '@/types';

import { storedVod } from './calendarFixtures';
import { renderHook } from './renderHook';

const EVENTS_URL = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';

const assign = (title: string): Assign => ({
  courseId: '1',
  courseTitle: 'Databases',
  prof: 'P',
  subject: 'Week 1',
  title,
  url: `https://learn.hansung.ac.kr/mod/assign/view.php?id=${title}`,
  dueDate: '2026-10-14 22:00:00',
  isSubmit: false,
});
const assigns = [assign('A'), assign('B'), assign('C')];
const none: never[] = [];

const at = (hours: number) => {
  const time = { dateTime: new Date(2026, 9, 14, hours).toISOString(), timeZone: 'Asia/Seoul' };
  return { start: time, end: time };
};
const expectedEvent = (title: string) => ({ summary: `Databases - ${title}`, colorId: '9', ...at(22) });
/** 마감 시각을 버리던 버전이 넣어 둔 일정 */
const oldEvent = (title: string, id = `old-${title}`) => ({ ...expectedEvent(title), id, ...at(0) });

const reply = (status: number, body: unknown = {}) =>
  ({ status, ok: status >= 200 && status < 300, json: async () => body }) as Response;

const sendMessage = vi.fn(async (message: { action: string }) =>
  message.action === 'getAuthToken' ? { token: 'tok' } : undefined
);

beforeEach(() => {
  sendMessage.mockClear();
  vi.stubGlobal('chrome', {
    runtime: { sendMessage },
    storage: { local: { get: (_k: string, cb: (r: object) => void) => cb({}), set: vi.fn(), remove: vi.fn() } },
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** 목록은 지금 캘린더, POST 는 제목별, PATCH 는 id 별로 정한 상태를 차례로 돌려준다 */
function stubCalendar({
  existing = [] as { id?: string; [key: string]: unknown }[],
  listStatus = 200,
  post = {} as Record<string, number[]>,
  patch = {} as Record<string, number[]>,
} = {}) {
  const posted: Record<string, unknown>[] = [];
  const patched: { id: string; body: object }[] = [];
  const calendar: object[] = [...existing];
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    if (init?.method === 'PATCH') {
      expect(url.startsWith(`${EVENTS_URL}/`)).toBe(true);
      const id = url.slice(EVENTS_URL.length + 1);
      const body = JSON.parse(init.body as string);
      patched.push({ id, body });
      const status = patch[id]?.shift() ?? 200;
      const index = existing.findIndex((e) => e.id === id);
      if (status === 200) calendar[index] = { ...calendar[index], ...body };
      return reply(status);
    }
    if (init?.method !== 'POST') return reply(listStatus, { items: [...calendar] });
    expect(url).toBe(EVENTS_URL);
    const body = JSON.parse(init.body as string);
    posted.push(body);
    const status = post[body.summary]?.shift() ?? 200;
    if (status === 200) calendar.push(body);
    return reply(status);
  });
  vi.stubGlobal('fetch', fetchMock);
  return { posted, patched, fetchMock };
}

async function sync(visible: Assign[] = assigns, vods: Vod[] = none, undatedCount = 0, onView?: () => void) {
  const hook = await renderHook(() => {
    const notifications = useNotifications();
    return {
      notifications,
      calendar: useCalendarConnection(notifications, vods, visible, none, { count: undatedCount, onView }),
    };
  }, undefined);
  // 이미 연결된 사용자의 흐름
  await act(async () => {
    await hook.result.current.calendar.handleCalendarLogin();
  });
  vi.useFakeTimers();
  await act(async () => {
    const done = hook.result.current.calendar.handleCalendarSync();
    await vi.runAllTimersAsync();
    await done;
  });
  return hook.result;
}

const notices = (result: Awaited<ReturnType<typeof sync>>) =>
  result.current.notifications.notifications
    // the sync() helper signs in first
    .filter(({ messageKey }) => messageKey !== 'calendar.loginSuccess')
    .map(({ messageKey, messageParams }) => ({ messageKey, messageParams }));

describe('calendar sync (current behaviour)', () => {
  it('posts every task with the same request body (only the id and the Dotbugi marker are added)', async () => {
    const { posted } = stubCalendar();
    const result = await sync();
    const bodies = posted.map(({ id, extendedProperties, ...rest }) => {
      expect(extendedProperties).toEqual({ private: { dotbugi: '1', dotbugiId: id } });
      return rest;
    });
    expect(bodies).toEqual([expectedEvent('A'), expectedEvent('B'), expectedEvent('C')]);
    expect(notices(result)).toEqual([{ messageKey: 'calendar.syncSuccess', messageParams: { count: 3 } }]);
  });

  it('does not add events that are already there, with or without a marker', async () => {
    const { posted } = stubCalendar({
      existing: [expectedEvent('A'), { ...expectedEvent('B'), summary: '  databases - b ' }],
    });
    await sync();
    expect(posted.map((e) => e.summary)).toEqual(['Databases - C']);
  });

  it('reports up to date when everything exists', async () => {
    const { posted } = stubCalendar({ existing: ['A', 'B', 'C'].map(expectedEvent) });
    const result = await sync();
    expect(posted).toEqual([]);
    expect(notices(result)).toEqual([{ messageKey: 'calendar.syncNoNew', messageParams: undefined }]);
  });

  it.each([
    ['the list', { listStatus: 401 }, 0],
    ['an insert', { post: { 'Databases - A': [401] } }, 3],
  ])('drops the token and shows the expired notice on a 401 from %s', async (_name, stub, posts) => {
    const { posted } = stubCalendar(stub);
    const result = await sync();
    expect(posted).toHaveLength(posts);
    expect(sendMessage).toHaveBeenCalledWith({ action: 'removeCachedAuthToken', token: 'tok' });
    expect(result.current.calendar.isCalendarConnected).toBe(false);
    expect(notices(result)).toEqual([{ messageKey: 'calendar.tokenExpired', messageParams: undefined }]);
  });

  it('retries a failed insert once and reports what is still failing', async () => {
    const { posted } = stubCalendar({ post: { 'Databases - A': [500, 200], 'Databases - C': [500, 500] } });
    const result = await sync();
    expect(posted).toHaveLength(5);
    expect(notices(result)).toEqual([{ messageKey: 'calendar.syncPartial', messageParams: { added: 2, failed: 1 } }]);
  });
});

describe('events that older versions put at 00:00', () => {
  const [a] = assigns;
  const upToDate = [{ messageKey: 'calendar.syncNoNew', messageParams: undefined }];
  const old = ['A', 'B', 'C'].map((title) => oldEvent(title));

  it('moves them to the deadline instead of adding them again', async () => {
    const { posted, patched } = stubCalendar({ existing: old });
    const result = await sync();
    expect(posted).toEqual([]);
    expect(patched).toEqual(old.map(({ id }) => ({ id, body: at(22) })));
    expect(notices(result)).toEqual(upToDate);
  });

  it('does nothing on the second sync', async () => {
    const { posted, patched, fetchMock } = stubCalendar({ existing: old });
    await sync();
    vi.useRealTimers();
    fetchMock.mockClear();
    const result = await sync();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect([posted.length, patched.length]).toEqual([0, 3]);
    expect(notices(result)).toEqual(upToDate);
  });

  it('leaves both alone when one is already at the deadline', async () => {
    const { posted, patched } = stubCalendar({ existing: [oldEvent('A'), expectedEvent('A')] });
    await sync([a]);
    expect([posted, patched]).toEqual([[], []]);
  });

  it.each([
    ['a description', { description: 'mine' }],
    ['a location', { location: 'Room 1' }],
    ['attendees', { attendees: [{ email: 'a@b.c' }] }],
    ['a series', { recurringEventId: 's' }],
    ['another title', { summary: 'Databases - a' }],
    ['another colour', { colorId: '6' }],
    ['another time', at(1)],
  ])('adds a new event and leaves one the user changed (%s)', async (_name, changes) => {
    const { posted, patched } = stubCalendar({ existing: [{ ...oldEvent('A'), ...changes }] });
    await sync([a]);
    expect(patched).toEqual([]);
    expect(posted).toHaveLength(1);
  });

  const twins = [a, { ...a, url: `${a.url}-2`, dueDate: '2026-10-14 23:00:00' }];

  it('uses one old event once for two tasks with the same title and day', async () => {
    const { posted, patched } = stubCalendar({ existing: [oldEvent('A')] });
    await sync(twins);
    expect(patched).toEqual([{ id: 'old-A', body: at(22) }]);
    expect(posted).toMatchObject([at(23)]);
  });

  it('moves one old event for each of two tasks with the same title and day', async () => {
    const { posted, patched } = stubCalendar({ existing: [oldEvent('A', 'x'), oldEvent('A', 'y')] });
    await sync(twins);
    expect(patched).toEqual([
      { id: 'x', body: at(22) },
      { id: 'y', body: at(23) },
    ]);
    expect(posted).toEqual([]);
  });

  it('keeps the event of a task whose deadline really is 00:00', async () => {
    const atMidnight = { ...a, dueDate: '2026-10-14 00:00:00' };
    const { posted, patched } = stubCalendar({ existing: [oldEvent('A')] });
    await sync([atMidnight]);
    expect([posted, patched]).toEqual([[], []]);
  });

  it('does not take that event away for another task with the same title', async () => {
    const atMidnight = { ...a, dueDate: '2026-10-14 00:00:00' };
    const { posted, patched } = stubCalendar({ existing: [oldEvent('A')] });
    await sync([atMidnight, a]);
    expect(patched).toEqual([]);
    expect(posted).toMatchObject([at(22)]);
  });

  it('retries a failed move once', async () => {
    const { patched } = stubCalendar({ existing: old, patch: { 'old-A': [500, 200] } });
    const result = await sync();
    expect(patched).toHaveLength(4);
    expect(notices(result)).toEqual(upToDate);
  });

  it('reports a move that keeps failing as failed', async () => {
    stubCalendar({ existing: [oldEvent('A')], patch: { 'old-A': [500, 500] } });
    const result = await sync([a]);
    expect(notices(result)).toEqual([{ messageKey: 'calendar.syncFailed', messageParams: { failed: 1 } }]);
  });

  it('does not count moves as added when something else fails', async () => {
    stubCalendar({ existing: [oldEvent('A')], patch: { 'old-A': [500, 500] } });
    const result = await sync();
    expect(notices(result)).toEqual([{ messageKey: 'calendar.syncPartial', messageParams: { added: 2, failed: 1 } }]);
  });

  it('drops the token on a 401 from a move', async () => {
    const { posted } = stubCalendar({ existing: [oldEvent('A')], patch: { 'old-A': [401] } });
    const result = await sync();
    expect(result.current.calendar.isCalendarConnected).toBe(false);
    expect(notices(result)).toEqual([{ messageKey: 'calendar.tokenExpired', messageParams: undefined }]);
    expect(posted).toHaveLength(2);
  });
});

describe('lectures at their closing time', () => {
  const time = (day: number, hours: number) => ({
    dateTime: new Date(2026, 9, day, hours).toISOString(),
    timeZone: 'Asia/Seoul',
  });
  const closing = { start: time(14, 23), end: time(14, 23) };
  const lecture = { summary: 'Databases - Week 1', colorId: '1' };
  const bar = (id: string, openDay: number) => ({ ...lecture, id, start: time(openDay, 9), end: time(14, 23) });
  const laterOpening = { ...storedVod, range: '2026-10-09 09:00:00 ~ 2026-10-14 23:00:00' };
  const syncVods = (vods: Vod[]) => sync([], vods);

  it('adds one short event at the closing time', async () => {
    const { posted } = stubCalendar();
    await syncVods([storedVod]);
    expect(posted).toMatchObject([{ ...lecture, ...closing }]);
  });

  it('moves an old bar instead of adding the lecture again, and does nothing afterwards', async () => {
    const { posted, patched } = stubCalendar({ existing: [bar('b', 7)] });
    await syncVods([storedVod]);
    vi.useRealTimers();
    await syncVods([storedVod]);
    expect(posted).toEqual([]);
    expect(patched).toEqual([{ id: 'b', body: closing }]);
  });

  it('adds one event for two ranges that close at the same time', async () => {
    const { posted } = stubCalendar();
    await syncVods([storedVod, laterOpening]);
    expect(posted).toMatchObject([closing]);
  });

  it('moves one of two old bars and never touches the other', async () => {
    const { posted, patched } = stubCalendar({ existing: [bar('b1', 7), bar('b2', 9)] });
    await syncVods([storedVod, laterOpening]);
    vi.useRealTimers();
    await syncVods([storedVod, laterOpening]);
    expect(posted).toEqual([]);
    expect(patched).toEqual([{ id: 'b1', body: closing }]);
  });

  it('moves the bar of the later opening when it is the only one', async () => {
    const { posted, patched } = stubCalendar({ existing: [bar('b2', 9)] });
    await syncVods([storedVod, laterOpening]);
    expect([posted.length, patched.map((p) => p.id)]).toEqual([0, ['b2']]);
  });

  it('leaves out a lecture without dates', async () => {
    const { posted, patched } = stubCalendar();
    await syncVods([{ ...storedVod, range: null }]);
    expect([posted, patched]).toEqual([[], []]);
  });

  it.each([
    ['events were added', assigns, 'calendar.syncSuccess'],
    ['there was nothing new', none, 'calendar.syncNoNew'],
  ])('offers to open the calendar when %s', async (_name, visible, messageKey) => {
    const openTab = vi.fn();
    vi.stubGlobal('open', openTab);
    stubCalendar();
    const result = await sync(visible);
    const notice = result.current.notifications.notifications.find((n) => n.messageKey === messageKey);
    expect(notice?.action?.labelKey).toBe('calendar.open');
    notice?.action?.onClick();
    expect(openTab).toHaveBeenCalledWith('https://calendar.google.com/calendar', '_blank', 'noopener');
  });

  it('tells how many tasks were left out for having no due date', async () => {
    stubCalendar();
    expect(notices(await sync(none, none, 2))).toEqual([
      { messageKey: 'calendar.syncNoNew', messageParams: undefined },
      { messageKey: 'calendar.undatedSkipped', messageParams: { count: 2 } },
    ]);
  });

  it('opens the left out tasks from the notice and takes the notice away', async () => {
    const onView = vi.fn();
    stubCalendar();
    const result = await sync(none, none, 2, onView);
    const skipped = result.current.notifications.notifications.find((n) => n.messageKey === 'calendar.undatedSkipped');
    await act(async () => skipped?.action?.onClick());
    expect(onView).toHaveBeenCalledOnce();
    expect(notices(result).map((n) => n.messageKey)).toEqual(['calendar.syncNoNew']);
  });
});
