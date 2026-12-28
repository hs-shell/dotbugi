import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useCalendarConnection } from '@/hooks/useCalendarConnection';
import { useNotifications } from '@/hooks/useNotifications';
import type { Assign } from '@/types';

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

const midnight = new Date(2026, 9, 14).toISOString();
const expectedEvent = (title: string) => ({
  summary: `Databases - ${title}`,
  colorId: '9',
  start: { dateTime: midnight, timeZone: 'Asia/Seoul' },
  end: { dateTime: midnight, timeZone: 'Asia/Seoul' },
});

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

/** 목록은 existing, POST 는 제목별로 정한 상태를 차례로 돌려준다 */
function stubCalendar({ existing = [] as object[], listStatus = 200, post = {} as Record<string, number[]> } = {}) {
  const posted: Record<string, unknown>[] = [];
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    if (init?.method !== 'POST') return reply(listStatus, { items: existing });
    expect(url).toBe(EVENTS_URL);
    const body = JSON.parse(init.body as string);
    posted.push(body);
    return reply(post[body.summary]?.shift() ?? 200);
  });
  vi.stubGlobal('fetch', fetchMock);
  return { posted, fetchMock };
}

async function sync() {
  const hook = await renderHook(() => {
    const notifications = useNotifications();
    return { notifications, calendar: useCalendarConnection(notifications, none, assigns, none) };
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
  result.current.notifications.notifications.map(({ messageKey, messageParams }) => ({ messageKey, messageParams }));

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
