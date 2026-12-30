import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useDashboard, type DashboardData } from '@/hooks/useDashboard';
import { useUndatedSetting } from '@/hooks/useUndatedSetting';
import i18n from '@/i18n';
import en from '@/i18n/locales/en/dashboard.json';
import ja from '@/i18n/locales/ja/dashboard.json';
import ko from '@/i18n/locales/ko/dashboard.json';
import zh from '@/i18n/locales/zh/dashboard.json';
import { injectBadgesIntoDOM } from '@/lib/courseStatus/badge';
import { loadStoredCalendarEvents } from '@/lib/storedCalendarEvents';
import { summarizeVods } from '@/lib/summarizeCourseData';
import NewDashboard from '@/popover/dashboard/new/NewDashboard';
import { useViewState } from '@/popover/dashboard/new/useViewState';
import { withUndated } from '@/popover/dashboard/new/withUndated';
import { useUnattendedVods } from '@/popover/player/hooks/useUnattendedVods';

import { assign, NOW, vod } from './dashboardFixtures';
import { renderHook } from './renderHook';

vi.unmock('@/i18n');
vi.mock('@/hooks/useGetCourses', async () => {
  const { useEffect } = await import('react');
  const courses = [{ courseId: '1', courseTitle: 'Database', prof: 'Kim' }];
  return {
    useGetCourses: (onInitialized: (a: typeof courses, b: typeof courses) => void) => {
      useEffect(() => onInitialized(courses, courses), [onInitialized]);
      return { trackedCourses: courses, trackedCourseIds: ['1'], isInitialized: true };
    },
  };
});

const KEY = 'showUndatedVods';
const undated = (title: string, extra: Parameters<typeof vod>[1] = {}) =>
  vod(title, { range: null, subject: `Week of ${title}`, ...extra });

const DATED = [vod('dated')];
const UNDATED = [undated('free'), undated('freeDone', { isAttendance: 'o', weeklyAttendance: 'o' })];
const ASSIGNS = [assign('no due', null), assign('due', '2026-10-15 23:59:00')];

let store: Record<string, unknown>;
const listeners = new Set<(changes: Record<string, chrome.storage.StorageChange>) => void>();
const posted: { summary: string; start: unknown; end: unknown }[] = [];

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
  await i18n.changeLanguage('ko');
  store = { lastRequestTime: String(Date.now()) };
  posted.length = 0;
  vi.stubGlobal('chrome', {
    runtime: { sendMessage: async () => ({ token: 'tok' }) },
    storage: {
      local: {
        get: (keys: string | string[], cb: (r: object) => void) =>
          cb(Object.fromEntries([keys].flat().flatMap((k) => (k in store ? [[k, store[k]]] : [])))),
        set: (items: Record<string, unknown>) => {
          Object.assign(store, items);
          const changes = Object.fromEntries(Object.entries(items).map(([k, v]) => [k, { newValue: v }]));
          listeners.forEach((fn) => fn(changes));
        },
        remove: (key: string) => delete store[key],
      },
      onChanged: {
        addListener: (fn: (changes: Record<string, chrome.storage.StorageChange>) => void) => listeners.add(fn),
        removeListener: (fn: (changes: Record<string, chrome.storage.StorageChange>) => void) => listeners.delete(fn),
      },
    },
  });
  vi.stubGlobal('fetch', async (_url: string, init?: RequestInit) => {
    if (init?.method === 'POST') posted.push(JSON.parse(String(init.body)));
    return { ok: true, status: 200, json: async () => ({ items: [] }) };
  });
});

afterEach(() => {
  listeners.clear();
  localStorage.clear();
  document.body.replaceChildren();
  vi.useRealTimers();
});

const settle = () => act(async () => new Promise((r) => setTimeout(r, 0)));
const change = async (items: Record<string, unknown>) => {
  await act(async () => chrome.storage.local.set(items));
  await settle();
};
const titles = (vods: { title: string }[]) => vods.map((v) => v.title);

describe('undated videos setting', () => {
  it('is off by default and follows storage changes', async () => {
    const { result } = await renderHook(useUndatedSetting, undefined);
    expect(result.current).toBe(false);
    await change({ [KEY]: true });
    expect(result.current).toBe(true);
    await change({ [KEY]: false });
    expect(result.current).toBe(false);
  });

  it('reads the stored value', async () => {
    store[KEY] = true;
    const { result } = await renderHook(useUndatedSetting, undefined);
    expect(result.current).toBe(true);
  });
});

async function collect(vods: unknown[]) {
  Object.assign(store, { vod: vods, assign: ASSIGNS });
  const dashboard = await renderHook(useDashboard, undefined);
  await settle();
  const player = await renderHook(useUnattendedVods, false);
  await settle();
  posted.length = 0;
  await act(async () => dashboard.result.current.calendar.handleCalendarSync());
  const data = dashboard.result.current;
  const shown = withUndated(data);
  const events = (list: typeof posted) => list.map(({ summary, start, end }) => ({ summary, start, end }));
  const result = {
    vods: data.vods,
    taskCount: data.taskCount,
    buttonCount: shown.taskCount,
    newVods: shown.vods,
    queue: titles(player.result.current.vods),
    synced: events(posted),
    stored: events(await loadStoredCalendarEvents()),
  };
  await dashboard.unmount();
  await player.unmount();
  return result;
}

describe('with the setting off', () => {
  it('gives the same counts, button count, player queue and calendar events as without undated videos', async () => {
    const without = await collect(DATED);
    const withThem = await collect([...UNDATED, ...DATED]);
    expect(withThem).toEqual(without);
    expect(without.synced.length).toBeGreaterThan(0);
  });
});

describe('with the setting on', () => {
  beforeEach(() => {
    store[KEY] = true;
  });

  it('adds them to the new design only, leaving classic data and calendar events as they are', async () => {
    const without = await collect(DATED);
    const withThem = await collect([...UNDATED, ...DATED]);
    expect(withThem.vods).toEqual(without.vods);
    expect(withThem.taskCount).toBe(without.taskCount);
    expect(withThem.synced).toEqual(without.synced);
    expect(withThem.stored).toEqual(without.stored);
    expect(titles(withThem.newVods)).toEqual(['dated', 'free', 'freeDone']);
    expect(withThem.buttonCount).toBe(without.buttonCount + 1);
  });

  it('leaves hidden ones out', async () => {
    store.hiddenTaskUrls = [UNDATED[0].url];
    Object.assign(store, { vod: UNDATED });
    const { result } = await renderHook(useDashboard, undefined);
    await settle();
    expect(titles(result.current.undated.vods)).toEqual(['freeDone']);
    expect(titles(withUndated(result.current).hiddenTaskInfos)).toEqual(['free']);
  });
});

describe('player queue', () => {
  const later = vod('later', { range: '2026-10-12 00:00:00 ~ 2026-10-20 23:59:59' });

  beforeEach(() => {
    store.vod = [...UNDATED, later, ...DATED];
  });

  it('puts unwatched undated videos at the end when on', async () => {
    store[KEY] = true;
    const { result } = await renderHook(useUnattendedVods, false);
    await settle();
    expect(titles(result.current.vods)).toEqual(['later', 'dated', 'free']);
  });

  it('reloads when the setting changes, but not while playing', async () => {
    const { result, rerender } = await renderHook(useUnattendedVods, false);
    await settle();
    expect(titles(result.current.vods)).toEqual(['later', 'dated']);

    await change({ [KEY]: true });
    expect(titles(result.current.vods)).toEqual(['later', 'dated', 'free']);

    await rerender(true);
    await change({ [KEY]: false });
    expect(titles(result.current.vods)).toEqual(['later', 'dated', 'free']);
  });
});

describe('other consumers', () => {
  it('puts no badge on an undated video, hidden or not', () => {
    const page = [...UNDATED, ...DATED]
      .map(
        (v) =>
          `<li class="modtype_vod"><div class="activityinstance"><a href="${v.url}"><span class="instancename">${v.title}</span></a></div></li>`
      )
      .join('');
    document.body.innerHTML = `<ul>${page}</ul>`;
    injectBadgesIntoDOM([...UNDATED, ...DATED], [], [], new Set([UNDATED[0].url]));
    const badged = [...document.querySelectorAll('[data-dotbugi-status]')].map((b) => b.closest('a')?.href);
    expect(badged).toEqual([DATED[0].url]);
  });

  it('leaves them out of the lecture summary', () => {
    expect(summarizeVods([...UNDATED, ...DATED])).toEqual(summarizeVods(DATED));
  });
});

describe('new dashboard', () => {
  let root: Root;
  let container: HTMLDivElement;
  const otherCourse = undated('other', { courseId: '2', courseTitle: 'Networks' });

  function Harness({ vods }: { vods: typeof UNDATED }) {
    const show = useUndatedSetting();
    const view = useViewState();
    const data = {
      vods: DATED,
      assigns: ASSIGNS,
      quizzes: [],
      seen: { trackedIds: [], pendingIds: new Set(), items: [] },
      undated: { vods, hiddenTasks: [], show, toggle: () => chrome.storage.local.set({ [KEY]: !show }) },
      hiddenTaskInfos: [],
      taskCount: 3,
      isPending: false,
      isError: false,
      remainingTime: 0,
      download: {},
      calendar: {},
    } as unknown as DashboardData;
    return <NewDashboard data={withUndated(data)} view={view} />;
  }

  async function open(vods = [...UNDATED, otherCourse]) {
    container = document.body.appendChild(document.createElement('div'));
    root = createRoot(container);
    await act(async () => root.render(<Harness vods={vods} />));
    await settle();
  }

  afterEach(async () => {
    await act(async () => root.unmount());
  });

  const buttons = () => [...container.querySelectorAll('button')];
  const find = (text: string) => buttons().find((b) => b.textContent === text);
  const click = async (element: Element | undefined | null) => {
    await act(async () => (element as HTMLElement).click());
    await settle();
  };
  const labelled = (label: string) => container.querySelector(`[aria-label="${label}"]`);
  const line = () => buttons().find((b) => /^기한 없는 강의 \d+개(보기|가리기)$/.test(b.textContent ?? ''));
  const panelBox = () => buttons().find((b) => /^기한 없는 강의 \d+개$/.test(b.textContent ?? ''));
  const tab = (name: string) => buttons().find((b) => b.textContent?.startsWith(name))?.textContent;
  const text = () => container.textContent ?? '';
  const type = async (value: string) => {
    const input = container.querySelector('input')!;
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  };

  it('offers them on the last line of the list and toggles the setting', async () => {
    await open();
    expect(line()?.textContent).toBe('기한 없는 강의 2개보기');
    expect(container.querySelector('main')?.lastElementChild).toBe(line());
    expect(text()).not.toContain('Week of free');
    expect(tab('강의')).toBe('강의1');

    await click(line());
    expect(store[KEY]).toBe(true);
    expect(line()?.textContent).toBe('기한 없는 강의 2개가리기');
    expect(tab('강의')).toBe('강의3');
    expect(tab('전체')).toBe('전체5');
    // 기한 없는 과제 뒤에 온다
    const group = [...container.querySelectorAll('section')].find((s) => s.textContent?.startsWith('기한 없음'))!;
    expect(group.textContent!.indexOf('no due')).toBeLessThan(group.textContent!.indexOf('Week of free'));
    // 완료한 것은 완료 목록에
    await click(buttons().find((b) => b.textContent?.startsWith('완료')));
    expect(text()).toContain('Week of freeDone');
  });

  it('shows the line only in the all and lecture tabs', async () => {
    await open();
    await click(buttons().find((b) => b.textContent?.startsWith('과제')));
    expect(line()).toBeUndefined();
    await click(buttons().find((b) => b.textContent?.startsWith('강의')));
    expect(line()).toBeDefined();
  });

  it('counts by course filter and search on the line, and hides it for done only or dated only', async () => {
    await open();
    await click(labelled('필터'));
    await click(find('Database'));
    expect(line()?.textContent).toBe('기한 없는 강의 1개보기');
    expect(panelBox()?.textContent).toBe('기한 없는 강의 2개');
    await click(find('Database'));

    await click(find('완료'));
    expect(line()).toBeUndefined();
    await click(find('완료'));

    await click(find('기한 있음'));
    expect(line()).toBeUndefined();
    await click(find('기한 없음'));
    expect(line()).toBeDefined();
    await click(find('기한 있음'));
    await click(find('기한 없음'));

    await click(labelled('검색'));
    await type('other');
    expect(line()?.textContent).toBe('기한 없는 강의 1개보기');
    await type('nothing');
    expect(line()).toBeUndefined();
  });

  it('has a filter panel checkbox that is not a filter', async () => {
    await open();
    await click(labelled('필터'));
    expect(labelled('표시')?.textContent).toBe('표시기한 없는 강의 2개');
    const filterButton = labelled('필터')!.className;

    await click(panelBox());
    expect(store[KEY]).toBe(true);
    expect(panelBox()?.getAttribute('aria-pressed')).toBe('true');
    expect(labelled('필터')!.className).toBe(filterButton);

    await click(labelled('필터'));
    expect(labelled('적용된 필터')).toBeNull();
  });

  it('offers nothing when no undated lecture is unfinished', async () => {
    await open([UNDATED[1]]);
    expect(line()).toBeUndefined();
    await click(labelled('필터'));
    expect(labelled('표시')).toBeNull();
  });

  it('keeps the filter panel checkbox while on, so it can be turned off after finishing them all', async () => {
    store[KEY] = true;
    await open([UNDATED[1]]);
    await click(labelled('필터'));
    await click(panelBox());
    expect(store[KEY]).toBe(false);
    expect(labelled('표시')).toBeNull();
  });

  it('counts them in the week view only when on', async () => {
    await open();
    await click(find('주간'));
    expect(text()).toContain('기한 없음 1');
    await change({ [KEY]: true });
    expect(text()).toContain('기한 없음 3');
  });
});

describe('undated videos copy', () => {
  it('exists in all four languages', () => {
    for (const locale of [ko, en, ja, zh]) {
      const { show, hide, group, ...count } = (locale as unknown as { undated: Record<string, string> }).undated;
      expect([show, hide, group, ...Object.values(count)].every(Boolean)).toBe(true);
      expect(Object.values(count).length).toBeGreaterThan(0);
    }
  });
});
