import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useCalendarConnection } from '@/hooks/useCalendarConnection';
import { useNotifications } from '@/hooks/useNotifications';
import type { Assign, Quiz, Vod } from '@/types';

import { reply, storedAssign } from './calendarFixtures';
import { renderHook } from './renderHook';

const noVods: Vod[] = [];
const noQuizzes: Quiz[] = [];
const assigns = [storedAssign] as Assign[];

function useSync(visibleAssigns: Assign[]) {
  const notifications = useNotifications();
  const calendar = useCalendarConnection(notifications, noVods, visibleAssigns, noQuizzes);
  return { ...calendar, notices: notifications.notifications };
}

let calendar: object[];
/** 목록 조회의 답을 순서대로 정한다. 다 쓰면 지금 캘린더를 돌려준다 */
let listReplies: (() => Promise<unknown>)[];

beforeEach(() => {
  calendar = [];
  listReplies = [];
  vi.stubGlobal('chrome', {
    runtime: { sendMessage: async () => ({ token: 'tok' }) },
    storage: { local: { get: (_key: string, cb: (r: object) => void) => cb({}), set: vi.fn(), remove: vi.fn() } },
  });
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_url: string, init?: RequestInit) => {
      if (init?.method === 'POST') {
        calendar.push(JSON.parse(init.body as string));
        return reply(200, {});
      }
      const next = listReplies.shift();
      return next ? next() : reply(200, { items: [...calendar] });
    })
  );
});
afterEach(() => vi.unstubAllGlobals());

const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)));

async function signedIn() {
  const hook = await renderHook(useSync, assigns);
  await act(async () => hook.result.current.handleCalendarLogin());
  return hook;
}

describe('calendar sync', () => {
  it('adds nothing new when everything is already there', async () => {
    const { result } = await signedIn();
    await act(async () => result.current.handleCalendarSync());
    await act(async () => result.current.handleCalendarSync());
    expect(calendar).toHaveLength(1);
  });

  it.each([
    ['403', async () => reply(403, { error: {} })],
    ['500', async () => reply(500, { error: {} })],
    ['a network error', async () => Promise.reject(new TypeError('network'))],
  ])('adds nothing and reports a failure when reading the calendar ends in %s', async (_name, failure) => {
    const { result } = await signedIn();
    await act(async () => result.current.handleCalendarSync());
    listReplies = [failure];
    await act(async () => result.current.handleCalendarSync());

    expect(calendar).toHaveLength(1);
    expect(result.current.notices.at(-1)).toMatchObject({
      type: 'error',
      messageKey: 'calendar.syncFailed',
      messageParams: { failed: 1 },
    });
  });

  it('adds nothing when only a later page fails', async () => {
    listReplies = [async () => reply(200, { items: [], nextPageToken: 'p2' }), async () => reply(500, { error: {} })];
    const { result } = await signedIn();
    await act(async () => result.current.handleCalendarSync());
    expect(calendar).toHaveLength(0);
  });

  it('runs once on a double press and can run again afterwards', async () => {
    const { result } = await signedIn();
    await act(async () => {
      await Promise.all([result.current.handleCalendarSync(), result.current.handleCalendarSync()]);
    });
    await settle();
    expect(calendar).toHaveLength(1);

    calendar = [];
    await act(async () => result.current.handleCalendarSync());
    expect(calendar).toHaveLength(1);
  });
});
