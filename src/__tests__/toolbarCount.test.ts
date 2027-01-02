import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { registerToolbarCount } from '@/lib/registerToolbarCount';

import { assign, NOW, vod } from './dashboardFixtures';

// service worker 번들에 i18n(react-i18next)이 딸려 오면 안 된다
const i18n = vi.hoisted(() => ({ loaded: false }));
vi.mock('@/i18n', () => {
  i18n.loaded = true;
  return { default: { t: (key: string) => key } };
});

const SOON = '#7b2f31';
const LEFT = '#26211c';
const ALARM = 'toolbarCount';
const DAY = 24 * 60 * 60 * 1000;

type Data = Record<string, unknown>;

let store: Data;
let badge: { text?: string; color?: string; textColor?: string };
let alarms: Map<string, unknown>;
let changed: (changes: Data, area: string) => void;
let alarmed: (alarm: { name: string }) => void;
let started: () => void;
let readDelays: number[];
const createAlarm = vi.fn((name: string, info: unknown) => void alarms.set(name, info));

// 기본 강의는 마감이 하루 넘게 남아 임박하지 않는다
const range = '2026-10-12 00:00:00 ~ 2026-10-20 23:59:59';

const data = (extra: Data = {}): Data => ({
  trackedCourseIds: ['1'],
  lastRequestTime: String(NOW.getTime()),
  vod: [vod('a', { range }), vod('b', { range })],
  assign: [assign('report', '2026-10-20 12:00:00'), assign('done', '2026-10-20 12:00:00', { isSubmit: true })],
  quiz: [],
  ...extra,
});

const settle = () => vi.advanceTimersByTimeAsync(100);
const change = async (items: Data, area = 'local') => {
  Object.assign(store, items);
  changed(items, area);
  await settle();
};
const register = async () => {
  registerToolbarCount();
  await settle();
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
  store = data();
  badge = {};
  alarms = new Map();
  readDelays = [];
  createAlarm.mockClear();
  vi.stubGlobal('chrome', {
    storage: {
      local: {
        // 읽은 순간의 값을 돌려주되, 응답은 늦게 올 수 있다
        get: () => {
          const snapshot = { ...store };
          const delay = readDelays.shift() ?? 0;
          return new Promise((resolve) => setTimeout(() => resolve(snapshot), delay));
        },
      },
      onChanged: { addListener: (l: typeof changed) => (changed = l) },
    },
    runtime: { onStartup: { addListener: (l: typeof started) => (started = l) } },
    alarms: {
      get: async (name: string) => alarms.get(name),
      create: createAlarm,
      onAlarm: { addListener: (l: typeof alarmed) => (alarmed = l) },
    },
    action: {
      setBadgeText: async ({ text }: { text: string }) => void (badge.text = text),
      setBadgeBackgroundColor: async ({ color }: { color: string }) => void (badge.color = color),
      setBadgeTextColor: async ({ color }: { color: string }) => void (badge.textColor = color),
    },
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('toolbar count', () => {
  it('shows the number of remaining tasks with white text', async () => {
    await register();
    expect(badge).toEqual({ text: '2', color: LEFT, textColor: '#ffffff' });
  });

  it('uses the warning colour when a task is due within a day', async () => {
    store = data({ assign: [assign('report', '2026-10-15 12:00:00')] });
    await register();
    expect(badge).toMatchObject({ text: '2', color: SOON });
  });

  it.each([
    [
      'all tasks are done',
      { vod: [vod('a', { weeklyAttendance: 'o' })], assign: [assign('a', null, { isSubmit: true })] },
    ],
    ['nothing was ever loaded', { lastRequestTime: undefined }],
    ['the data is older than 3 days', { lastRequestTime: String(NOW.getTime() - 3 * DAY - 1) }],
  ])('is empty when %s', async (_, extra) => {
    store = data(extra);
    await register();
    expect(badge.text).toBe('');
  });

  it('keeps the count for data exactly 3 days old', async () => {
    store = data({ lastRequestTime: String(NOW.getTime() - 3 * DAY) });
    await register();
    expect(badge.text).toBe('2');
  });

  it('follows changes of the stored data', async () => {
    await register();
    await change({ hiddenTaskUrls: [assign('report', null).url] });
    expect(badge.text).toBe('1');
    await change({ lastRequestTime: undefined });
    expect(badge.text).toBe('');
  });

  it('ignores other keys and other storage areas', async () => {
    await register();
    store.hiddenTaskUrls = [assign('report', null).url];
    changed({ language: {} }, 'local');
    changed({ hiddenTaskUrls: {} }, 'sync');
    await settle();
    expect(badge.text).toBe('2');
  });

  it('matches the final data when updates overlap', async () => {
    await register();
    readDelays = [50, 0];
    const first = change({ assign: [assign('x', null), assign('y', null)] });
    const second = change({ assign: [] });
    await Promise.all([first, second]);
    expect(badge.text).toBe('1');
  });

  it('updates when the browser starts', async () => {
    await register();
    store.assign = [];
    started();
    await settle();
    expect(badge.text).toBe('1');
  });

  it('recounts on the alarm after a deadline passed', async () => {
    store = data({ assign: [assign('report', '2026-10-14 19:40:00')] });
    await register();
    expect(badge).toMatchObject({ text: '2', color: SOON });

    vi.setSystemTime(new Date(2026, 9, 14, 20, 0));
    alarmed({ name: ALARM });
    await settle();
    expect(badge).toMatchObject({ text: '1', color: LEFT });
  });

  it('creates a 30 minute alarm only when there is none', async () => {
    await register();
    expect(createAlarm.mock.calls).toEqual([[ALARM, { periodInMinutes: 30 }]]);
    await register();
    expect(createAlarm).toHaveBeenCalledTimes(1);
  });

  it('does not load i18n into the service worker', () => {
    expect(i18n.loaded).toBe(false);
  });
});
