import { act, useEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useCalendarConnection } from '@/hooks/useCalendarConnection';
import type { DashboardData } from '@/hooks/useDashboard';
import { useNotifications, type Notifications } from '@/hooks/useNotifications';
import i18n from '@/i18n';
import SettingsView from '@/popover/dashboard/new/SettingsView';
import { toNoticeText } from '@/popover/dashboard/new/noticeText';

import { markedEvent, reply, storedAssign, unmarkedEvent } from './calendarFixtures';

vi.unmock('@/i18n');

const none: never[] = [];
let notifications: Notifications;
let root: Root;
let container: HTMLDivElement;
let connected = true;

function Harness() {
  const current = useNotifications();
  useEffect(() => {
    notifications = current;
  });
  const calendar = useCalendarConnection(current, none, none, none);
  const data = { calendar, hiddenTaskInfos: [], autoRefresh: true } as unknown as DashboardData;
  return <SettingsView data={data} onBack={() => {}} />;
}

beforeEach(async () => {
  connected = true;
  await i18n.changeLanguage('ko');
  const store: Record<string, unknown> = { assign: [storedAssign] };
  vi.stubGlobal('chrome', {
    runtime: { sendMessage: async () => ({ token: 'tok' }) },
    storage: {
      local: {
        get: (_keys: string, cb: (r: object) => void) => cb(connected ? { ...store, calendarLoggedIn: true } : store),
        set: vi.fn(),
        remove: vi.fn(),
      },
      onChanged: { addListener: vi.fn(), removeListener: vi.fn() },
    },
  });
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** 목록은 remaining 을 돌려주고, DELETE 에 성공하면 거기서 뺀다 */
function stubCalendar({ events = [markedEvent('m1'), unmarkedEvent('o1')], failing = {} as Record<string, number> }) {
  let remaining = events as { id: string; extendedProperties?: unknown }[];
  const deleted: string[] = [];
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    if (init?.method !== 'DELETE') {
      const onlyMarked = new URL(url).searchParams.has('privateExtendedProperty');
      return reply(200, { items: onlyMarked ? remaining.filter((e) => e.extendedProperties) : remaining });
    }
    const id = url.split('/events/')[1];
    deleted.push(id);
    if (failing[id]) return reply(failing[id]);
    remaining = remaining.filter((e) => e.id !== id);
    return reply(204);
  });
  vi.stubGlobal('fetch', fetchMock);
  return { deleted, fetchMock };
}

const settle = () => act(async () => new Promise((r) => setTimeout(r, 0)));

async function open() {
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
  await act(async () => root.render(<Harness />));
  await settle();
}

const button = (text: string) =>
  [...container.querySelectorAll('button')].find((b) => b.textContent?.includes(text)) as HTMLButtonElement;
const click = async (element: HTMLElement) => {
  await act(async () => element.click());
  await settle();
};
const boxes = () => [...container.querySelectorAll<HTMLInputElement>('input[type=checkbox]')];
const ROW = '추가한 일정 모두 삭제';
const notices = () => notifications.notifications.map((n) => toNoticeText(n));

describe('deleting added events from settings', () => {
  it('sends nothing to Google when not connected', async () => {
    connected = false;
    const { fetchMock } = stubCalendar({});
    await open();
    expect(button(ROW)).toBeUndefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('hides the row when there is nothing to delete', async () => {
    stubCalendar({ events: [] });
    await open();
    expect(button(ROW)).toBeUndefined();
  });

  it('ticks marked events, leaves older ones unticked and deletes only what is ticked', async () => {
    const { deleted } = stubCalendar({});
    await open();
    expect(button(ROW).textContent).toContain('1개');

    await click(button(ROW));
    expect(deleted).toEqual([]);
    expect(container.textContent).toContain('돋부기가 추가한 일정 1개');
    expect(container.textContent).toContain('Google 캘린더에서 삭제합니다');
    expect(container.textContent).toContain('확인이 필요한 일정 1개');
    expect(container.textContent).toContain('제목, 시간, 색이 할 일과 같습니다. 직접 만든 일정이면 선택하지 않습니다.');
    expect(container.textContent).toContain('Databases - SQL');
    expect(container.textContent).toContain('남은 할 일은 캘린더 동기화로 다시 추가할 수 있습니다.');
    expect(boxes().map((b) => [b.checked, b.labels?.length])).toEqual([
      [true, 1],
      [false, 1],
    ]);

    await click(button('1개 삭제'));
    expect(deleted).toEqual(['m1']);
    expect(notices()).toEqual([{ tag: 'done', key: 'notice.eventsDeleted', params: { count: 1 } }]);
    // 설정으로 돌아와 다시 찾은 결과를 보여준다
    expect(button(ROW).textContent).toContain('1개');
    expect(boxes()).toEqual([]);
  });

  it('includes a ticked older event in the count and the request, then drops the row', async () => {
    const { deleted } = stubCalendar({});
    await open();
    await click(button(ROW));
    await click(boxes()[1]);
    await click(button('2개 삭제'));
    expect(deleted).toEqual(['m1', 'o1']);
    expect(button(ROW)).toBeUndefined();
  });

  it('disables the button when nothing is ticked and deletes nothing on cancel', async () => {
    const { deleted } = stubCalendar({});
    await open();
    await click(button(ROW));
    await click(boxes()[0]);
    expect(button('0개 삭제').disabled).toBe(true);
    await click(button('취소'));
    expect(button(ROW)).toBeDefined();
    expect(deleted).toEqual([]);
  });

  it('runs once on a double click and disables the button while deleting', async () => {
    const { deleted } = stubCalendar({ events: [markedEvent('m1'), markedEvent('m2'), markedEvent('m3')] });
    await open();
    await click(button(ROW));
    vi.useFakeTimers();
    const remove = button('3개 삭제');
    await act(async () => {
      remove.click();
      remove.click();
    });
    expect(button('3개 삭제').disabled).toBe(true);
    await act(async () => vi.runAllTimersAsync());
    expect(deleted).toEqual(['m1', 'm2', 'm3']);
  });

  it('says how many are left after a partial failure', async () => {
    stubCalendar({ events: [markedEvent('m1'), markedEvent('m2')], failing: { m2: 500 } });
    await open();
    await click(button(ROW));
    await click(button('2개 삭제'));
    expect(notices()).toEqual([{ tag: 'failed', key: 'notice.eventsLeft', params: { failed: 1, total: 2 } }]);
    expect(button(ROW).textContent).toContain('1개');
  });

  it('follows the expired login path on a 401 while deleting', async () => {
    stubCalendar({ failing: { m1: 401 } });
    await open();
    await click(button(ROW));
    await click(button('1개 삭제'));
    expect(notices()).toEqual([{ tag: 'expired', key: 'notice.calendarLogin', params: undefined }]);
    expect(button(ROW)).toBeUndefined();
  });

  it('shows an error and no count when a later page fails, and deletes nothing', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(reply(200, { items: [markedEvent('m1')], nextPageToken: 'p2' }))
      .mockResolvedValue(reply(500));
    vi.stubGlobal('fetch', fetchMock);
    await open();
    expect(button(ROW).textContent).toBe(`${ROW}확인 실패 · 다시 시도`);
    await click(button(ROW));
    expect(boxes()).toEqual([]);
    expect(fetchMock.mock.calls.every(([, init]) => init?.method !== 'DELETE')).toBe(true);
  });
});
