import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useCalendarConnection } from '@/hooks/useCalendarConnection';
import { useNotifications } from '@/hooks/useNotifications';
import i18n from '@/i18n';
import MoreMenu from '@/popover/dashboard/new/MoreMenu';

import { renderHook } from './renderHook';

vi.unmock('@/i18n');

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
  it('says so when the sign-in works', async () => {
    const t = await setup();
    await t.press('handleCalendarLogin');
    await t.answer(0, 'tok');
    expect(t.isConnected()).toBe(true);
    expect(t.keys()).toEqual(['calendar.loginSuccess']);
  });

  it('opens the sign-in again when the first one never answers', async () => {
    const t = await setup();
    await t.press('handleCalendarLogin');
    await t.press('handleCalendarLogin');
    expect(pending).toHaveLength(2);
    await t.answer(1, 'tok');
    expect(t.keys()).toEqual(['calendar.loginSuccess']);
  });

  it('shows a failed sign-in with a retry, but not one replaced by a newer try', async () => {
    const t = await setup();
    await t.press('handleCalendarLogin');
    await t.press('handleCalendarLogin');
    await t.answer(0, null);
    expect(t.keys()).toEqual([]);
    await t.answer(1, null);
    expect(t.keys()).toEqual(['calendar.loginFailed']);
    await act(async () => t.notices()[0].retry?.());
    expect(t.keys()).toEqual([]);
    await t.answer(2, 'tok');
    expect(t.keys()).toEqual(['calendar.loginSuccess']);
  });

  it('says so after signing in again from the expired notice', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ status: 401, ok: false, json: async () => ({}) }) as Response)
    );
    const t = await setup();
    await t.press('handleCalendarLogin');
    await t.answer(0, 'old');
    await t.press('handleCalendarSync');
    const expired = t.notices().find((n) => n.messageKey === 'calendar.tokenExpired');
    await act(async () => expired?.action?.onClick());
    await t.answer(1, 'new');
    expect(t.isConnected()).toBe(true);
    expect(t.keys()).toEqual(['calendar.loginSuccess', 'calendar.loginSuccess']);
  });
});

describe('calendar menu item', () => {
  it.each([
    [false, '캘린더 로그인'],
    [true, '캘린더 동기화'],
  ])('connected: %s shows %s', async (isCalendarConnected, label) => {
    await i18n.changeLanguage('ko');
    const noop = () => {};
    const container = document.body.appendChild(document.createElement('div'));
    const root = createRoot(container);
    await act(async () =>
      root.render(
        <MoreMenu isCalendarConnected={isCalendarConnected} onLogin={noop} onSync={noop} onOpenSettings={noop} />
      )
    );
    const button = container.querySelector('button')!;
    await act(async () => void button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })));
    const items = [...document.querySelectorAll('[role=menuitem]')].map((item) => item.textContent);
    await act(async () => root.unmount());
    container.remove();
    expect(items).toEqual([label, '설정']);
  });
});
