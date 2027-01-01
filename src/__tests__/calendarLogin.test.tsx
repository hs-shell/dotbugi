import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useCalendarConnection } from '@/hooks/useCalendarConnection';
import { useNotifications } from '@/hooks/useNotifications';

import { renderHook } from './renderHook';

const none: never[] = [];
/** 로그인 창이 아직 답하지 않은 요청들 */
let pending: ((response: { token: string | null }) => void)[];

beforeEach(() => {
  pending = [];
  vi.stubGlobal('chrome', {
    runtime: {
      sendMessage: ({ action }: { action: string }) =>
        action === 'getAuthToken' ? new Promise((resolve) => pending.push(resolve)) : Promise.resolve(),
    },
    storage: { local: { get: (_k: string, cb: (r: object) => void) => cb({}), set: vi.fn(), remove: vi.fn() } },
  });
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ status: 200, ok: true, json: async () => ({ items: [] }) }) as Response)
  );
});
afterEach(() => vi.unstubAllGlobals());

async function setup() {
  const { result } = await renderHook(() => {
    const notifications = useNotifications();
    return { notifications, calendar: useCalendarConnection(notifications, none, none, none) };
  }, undefined);
  return {
    press: (name: 'handleCalendarSync' | 'handleCalendarLogin') =>
      act(async () => void result.current.calendar[name]()),
    answer: (index: number, token: string | null) => act(async () => pending[index]({ token })),
    notices: () => result.current.notifications.notifications,
    keys: () => result.current.notifications.notifications.map((n) => n.messageKey),
    isConnected: () => result.current.calendar.isCalendarConnected,
  };
}

describe('calendar sign-in', () => {
  it('tells the user to sign in when Sync is pressed while signed out, then syncs', async () => {
    const t = await setup();
    await t.press('handleCalendarSync');
    expect(t.keys()).toEqual(['calendar.loginNeeded']);
    await t.answer(0, 'tok');
    expect(t.isConnected()).toBe(true);
    expect(t.keys()).toEqual(['calendar.syncNoNew']);
  });

  it('opens the sign-in again when the first one never answers', async () => {
    const t = await setup();
    await t.press('handleCalendarSync');
    await t.press('handleCalendarSync');
    expect(pending).toHaveLength(2);
    await t.answer(1, 'tok');
    expect(t.keys()).toContain('calendar.syncNoNew');
  });

  it('shows a failed sign-in, and Try again goes on to the sync', async () => {
    const t = await setup();
    await t.press('handleCalendarSync');
    await t.answer(0, null);
    expect(t.keys()).toEqual(['calendar.loginFailed']);
    await act(async () => void t.notices()[0].retry?.());
    expect(t.keys()).toEqual(['calendar.loginNeeded']);
    await t.answer(1, 'tok');
    expect(t.keys()).toEqual(['calendar.syncNoNew']);
  });

  it('shows a failed sign-in from the settings too, but not one replaced by a newer try', async () => {
    const t = await setup();
    await t.press('handleCalendarLogin');
    await t.press('handleCalendarLogin');
    await t.answer(0, null);
    expect(t.keys()).toEqual([]);
    await t.answer(1, null);
    expect(t.keys()).toEqual(['calendar.loginFailed']);
  });
});
