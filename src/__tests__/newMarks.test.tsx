import { act, useEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useDashboard, type DashboardData } from '@/hooks/useDashboard';
import i18n from '@/i18n';
import NewDashboard from '@/popover/dashboard/new/NewDashboard';
import { useViewState } from '@/popover/dashboard/new/useViewState';

import { assign, NOW, vod } from './dashboardFixtures';
import { renderHook, stubChromeStorage } from './renderHook';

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

const KEY = 'seenTasks';
const DUE = '2026-10-15 23:59:00';

let store: Record<string, unknown>;
let root: Root | null = null;
let container: HTMLDivElement;

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
  await i18n.changeLanguage('ko');
  store = {};
  const { chromeStub } = stubChromeStorage(store, { emitOnSet: true });
  // 캘린더 연동 훅은 키를 문자열 하나로 읽는다
  const { get } = chromeStub.storage.local;
  chromeStub.storage.local.get = (keys, cb) => get([keys].flat(), cb);
  vi.stubGlobal('chrome', chromeStub);
});

afterEach(async () => {
  await close();
  localStorage.clear();
  vi.useRealTimers();
});

const settle = () => act(async () => new Promise((r) => setTimeout(r, 0)));

interface Loaded {
  vods?: ReturnType<typeof vod>[];
  assigns?: ReturnType<typeof assign>[];
  trackedIds?: string[];
  pendingIds?: string[];
  isPending?: boolean;
  isError?: boolean;
}

function toData({ vods = [], assigns = [], trackedIds = ['1'], pendingIds = [], ...flags }: Loaded) {
  return {
    vods,
    assigns,
    quizzes: [],
    seen: { trackedIds, pendingIds: new Set(pendingIds), items: [...vods, ...assigns] },
    undated: { vods: [], hiddenTasks: [], show: false, toggle: () => {} },
    hiddenTaskInfos: [],
    taskCount: 0,
    isPending: false,
    isError: false,
    remainingTime: 0,
    download: {},
    calendar: {},
    ...flags,
  } as unknown as DashboardData;
}

let view: ReturnType<typeof useViewState>;

function Harness({ data }: { data: DashboardData }) {
  const current = useViewState();
  useEffect(() => {
    view = current;
  });
  return <NewDashboard data={data} view={current} />;
}

async function show(loaded: Loaded) {
  if (!root) {
    container = document.body.appendChild(document.createElement('div'));
    root = createRoot(container);
  }
  const data = toData(loaded);
  await act(async () => root!.render(<Harness data={data} />));
  await settle();
}

async function close() {
  if (!root) return;
  await act(async () => root!.unmount());
  container.remove();
  root = null;
}

const go = async (screen: 'list' | 'week' | 'settings') => {
  await act(async () => view.setScreen(screen));
  await settle();
};

/** NEW 가 붙은 줄의 제목 */
const marked = () =>
  [...container.querySelectorAll('span')]
    .filter((s) => s.textContent === 'NEW')
    .map((tag) => tag.parentElement!.parentElement!.children[1].textContent);

const old = assign('old', DUE);
const fresh = assign('fresh', DUE);
const seenOld = () => ({ '1': [old.url] });

describe('new marks', () => {
  it('marks nothing on first use and records what is shown', async () => {
    await show({ assigns: [old] });
    expect(marked()).toEqual([]);
    expect(store[KEY]).toEqual({ '1': [old.url] });

    await show({ assigns: [old, fresh] });
    expect(marked()).toEqual([]);
  });

  it('puts the tag first in the tag row of an unseen task only', async () => {
    store[KEY] = seenOld();
    await show({ assigns: [old, fresh] });
    expect(marked()).toEqual(['fresh']);
    const tag = [...container.querySelectorAll('span')].find((s) => s.textContent === 'NEW')!;
    expect(tag.parentElement!.firstElementChild).toBe(tag);
    expect(tag.nextElementSibling!.textContent).toBe('과제');
  });

  it('puts the tag first in the course line of the week view', async () => {
    store[KEY] = seenOld();
    await show({ assigns: [old, fresh] });
    await go('week');
    await act(async () => view.setPick({ day: null, course: null }));
    expect(marked()).toEqual(['fresh']);
    const tag = [...container.querySelectorAll('span')].find((s) => s.textContent === 'NEW')!;
    expect(tag.parentElement!.firstElementChild).toBe(tag);
    expect(tag.parentElement!.textContent).toBe('NEWDatabase · 과제');
  });

  it('does not mark finished tasks', async () => {
    store[KEY] = seenOld();
    await show({ assigns: [old, assign('submitted', DUE, { isSubmit: true })] });
    await act(async () => view.setFilter((prev) => ({ ...prev, status: ['done'] })));
    expect(container.textContent).toContain('submitted');
    expect(marked()).toEqual([]);
  });

  it('marks a lecture week only for an unwatched unseen video', async () => {
    const seenVideo = vod('a');
    store[KEY] = { '1': [seenVideo.url] };
    await show({ vods: [seenVideo, vod('watched', { isAttendance: 'o' })] });
    expect(marked()).toEqual([]);

    await show({ vods: [seenVideo, vod('unwatched')] });
    expect(marked()).toEqual(['Week 7']);
  });

  it('marks nothing in a course that was not tracked when last recorded', async () => {
    store[KEY] = seenOld();
    const other = assign('other', DUE, { courseId: '2' });
    await show({ assigns: [old, other], trackedIds: ['1', '2'] });
    expect(marked()).toEqual([]);
    expect(store[KEY]).toEqual({ '1': [old.url], '2': [other.url] });
  });

  it('does not record a course that is still being added', async () => {
    await show({ assigns: [old], trackedIds: ['1', '2'], pendingIds: ['2'] });
    expect(store[KEY]).toEqual({ '1': [old.url] });
  });

  it.each([
    ['loading', { assigns: [old], isPending: true }],
    ['after an error', { assigns: [old], isError: true }],
    ['empty', {}],
  ])('records nothing while %s', async (_name, loaded) => {
    await show(loaded);
    expect(store[KEY]).toBeUndefined();
  });

  it('keeps seen items that are missing for a while and drops untracked courses', async () => {
    store[KEY] = { '1': [old.url, fresh.url], '9': ['gone'] };
    await show({ assigns: [old] });
    expect(store[KEY]).toEqual({ '1': [old.url, fresh.url] });
    await close();

    await show({ assigns: [old, fresh] });
    expect(marked()).toEqual([]);
  });

  it('keeps marks while open, marks refreshed arrivals, and drops them on the next open', async () => {
    store[KEY] = seenOld();
    await show({ assigns: [old, fresh] });
    await go('settings');
    await go('week');
    await go('list');
    expect(marked()).toEqual(['fresh']);

    const later = assign('later', DUE);
    await show({ assigns: [old, fresh], isPending: true });
    await show({ assigns: [old, fresh, later] });
    expect(marked()).toEqual(['fresh', 'later']);

    await close();
    await show({ assigns: [old, fresh, later] });
    expect(marked()).toEqual([]);
  });

  it('keeps marks when another context records them, and does not overwrite its record', async () => {
    store[KEY] = seenOld();
    await show({ assigns: [old, fresh] });
    await act(async () => chrome.storage.local.set({ [KEY]: { '1': [old.url, fresh.url, 'elsewhere'] } }));
    await show({ assigns: [old, fresh] });
    expect(marked()).toEqual(['fresh']);
    expect(store[KEY]).toEqual({ '1': [old.url, fresh.url, 'elsewhere'] });
  });

  it('records nothing while only the settings are on screen', async () => {
    store[KEY] = seenOld();
    await show({ isPending: true });
    await go('settings');
    await show({ assigns: [old, fresh] });
    expect(store[KEY]).toEqual(seenOld());
  });
});

describe('items counted as seen', () => {
  it('includes hidden tasks and undated lectures that are switched off', async () => {
    const undated = vod('undated', { range: null });
    Object.assign(store, {
      lastRequestTime: String(Date.now()),
      vod: [undated],
      assign: [old, fresh],
      hiddenTaskUrls: [fresh.url],
    });
    const { result } = await renderHook(useDashboard, undefined);
    await settle();
    expect(result.current.seen.trackedIds).toEqual(['1']);
    expect(result.current.seen.items.map((i) => i.url)).toEqual([undated.url, old.url, fresh.url]);
  });
});
