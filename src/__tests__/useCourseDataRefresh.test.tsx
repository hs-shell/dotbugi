import { act, useEffect } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useCourseData } from '@/hooks/useCourseData';
import { scrapeCourseData } from '@/lib/fetchCourseData';
import { loadAutoRefresh, REFRESH_REQUEST_KEY } from '@/lib/autoRefreshSetting';
import { saveDataToStorage } from '@/lib/storage';
import { CACHE_TTL_MS, getLastRequestTime, setLastRequestTime } from '@/lib/cache';
import type { CourseBase, Vod } from '@/types';
import { stubChromeStorage } from './renderHook';

vi.mock('@/lib/fetchCourseData', () => ({ scrapeCourseData: vi.fn() }));
vi.mock('@/lib/autoRefreshSetting', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/autoRefreshSetting')>()),
  loadAutoRefresh: vi.fn(),
  saveAutoRefreshMode: vi.fn(() => 0),
}));

const stored: Record<string, unknown> = {};
vi.mock('@/lib/storage', () => ({
  loadDataFromStorage: (key: string, cb: (data: unknown) => void) => cb(stored[key] ?? null),
  saveDataToStorage: vi.fn(),
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const COURSE: CourseBase = { courseId: '1', courseTitle: '자료구조', prof: '교수' };
const STORED_VOD = {
  courseId: '1',
  title: '저장된 강의',
  week: 1,
  range: '2024-01-01 00:00:00 ~ 2099-12-31 23:59:00',
} as unknown as Vod;
const EMPTY_SCRAPE = {
  vodDataArray: [],
  vodAttendanceArray: [],
  assignDataArray: [],
  quizDataArray: [],
  announcementArray: [],
  failed: [],
};
// 캐시 만료(1시간 초과) 상태
const STALE_TIME = Date.now() - CACHE_TTL_MS - 60_000;

const chromeStore: Record<string, unknown> = {};
let emitChange: ReturnType<typeof stubChromeStorage>['emitChange'];

let root: Root;
let result: ReturnType<typeof useCourseData>;

function Harness({ courses }: { courses: CourseBase[] }) {
  const value = useCourseData(courses);
  // 렌더 중 바깥 변수를 바꾸지 않도록 커밋 후에 꺼낸다
  useEffect(() => {
    result = value;
  });
  return null;
}

const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 10)));

async function mountAndLoad() {
  root = createRoot(document.createElement('div'));
  await act(async () => root.render(<Harness courses={[COURSE]} />));
  await act(async () => result.loadInitialData([COURSE]));
  await settle();
}

beforeEach(async () => {
  vi.clearAllMocks();
  Object.keys(chromeStore).forEach((k) => delete chromeStore[k]);
  const stub = stubChromeStorage(chromeStore);
  emitChange = stub.emitChange;
  vi.stubGlobal('chrome', stub.chromeStub);
  Object.keys(stored).forEach((k) => delete stored[k]);
  stored.vod = [STORED_VOD];
  sessionStorage.clear();
  await setLastRequestTime(STALE_TIME);
  vi.mocked(scrapeCourseData).mockResolvedValue(EMPTY_SCRAPE as never);
});

afterEach(() => {
  act(() => root.unmount());
});

describe('useCourseData — 자동 새로고침 설정', () => {
  it('켜져 있으면 캐시가 만료됐을 때 새로고침한다', async () => {
    vi.mocked(loadAutoRefresh).mockResolvedValue(true);
    await mountAndLoad();
    expect(scrapeCourseData).toHaveBeenCalled();
  });

  it('꺼져 있으면 캐시가 만료돼도 새로고침하지 않고 저장된 데이터를 표시한다', async () => {
    vi.mocked(loadAutoRefresh).mockResolvedValue(false);
    await mountAndLoad();
    expect(scrapeCourseData).not.toHaveBeenCalled();
    expect(result.vods).toEqual([STORED_VOD]);
    expect(result.autoRefresh).toBe(false);
  });

  it('꺼져 있어도 다른 페이지 배너에서 요청한 새로고침은 한 번 수행한다', async () => {
    vi.mocked(loadAutoRefresh).mockResolvedValue(false);
    sessionStorage.setItem(REFRESH_REQUEST_KEY, '1');
    await mountAndLoad();
    expect(scrapeCourseData).toHaveBeenCalled();
    expect(sessionStorage.getItem(REFRESH_REQUEST_KEY)).toBeNull();
  });
});

describe('useCourseData — 페이지 이동 시 중단', () => {
  it('새로고침 중 페이지를 떠나면 저장하지 않고 이전 데이터로 되돌린다', async () => {
    vi.mocked(loadAutoRefresh).mockResolvedValue(true);
    vi.mocked(scrapeCourseData).mockImplementation(async (_id, _q, _c, signal) => {
      window.dispatchEvent(new Event('beforeunload'));
      signal!.throwIfAborted();
      return EMPTY_SCRAPE as never;
    });

    await mountAndLoad();

    expect(scrapeCourseData).toHaveBeenCalledWith('1', undefined, undefined, expect.any(AbortSignal));
    expect(saveDataToStorage).not.toHaveBeenCalled();
    expect(result.vods).toEqual([STORED_VOD]);
    expect(result.isPending).toBe(false);
    expect(result.isError).toBe(false);
    expect(await getLastRequestTime()).toBe(STALE_TIME);
  });
});

describe('useCourseData: progress and cancel', () => {
  const OTHER: CourseBase = { courseId: '2', courseTitle: '운영체제', prof: '교수' };
  const finish: Record<string, () => void> = {};

  beforeEach(() => {
    vi.mocked(loadAutoRefresh).mockResolvedValue(true);
    vi.mocked(scrapeCourseData).mockImplementation(
      (id, _q, _c, signal) =>
        new Promise((resolve, reject) => {
          finish[id] = () => resolve(EMPTY_SCRAPE as never);
          signal!.addEventListener('abort', () => reject(signal!.reason));
        })
    );
  });

  async function startTwo() {
    root = createRoot(document.createElement('div'));
    await act(async () => root.render(<Harness courses={[COURSE, OTHER]} />));
    await act(async () => result.loadInitialData([COURSE, OTHER]));
    await settle();
  }

  it('counts finished courses and names one still being read', async () => {
    await startTwo();
    expect(result.progress).toEqual({ done: 0, total: 2, course: '자료구조' });
    await act(async () => finish['1']());
    expect(result.progress).toEqual({ done: 1, total: 2, course: '운영체제' });
    await act(async () => finish['2']());
    await settle();
    expect(result.progress).toBeNull();
    expect(result.cancelledAt).toBe(0);
  });

  it('reads four courses at a time and stops the rest when one fails', async () => {
    const courses = [1, 2, 3, 4, 5, 6].map((n) => ({ courseId: `${n}`, courseTitle: `과목 ${n}`, prof: '교수' }));
    root = createRoot(document.createElement('div'));
    await act(async () => root.render(<Harness courses={courses} />));
    await act(async () => result.loadInitialData(courses));
    await settle();
    expect(scrapeCourseData).toHaveBeenCalledTimes(4);
    vi.mocked(scrapeCourseData).mockRejectedValueOnce(new Error('HTTP 500'));
    await act(async () => finish['1']());
    await settle();
    expect(result).toMatchObject({ isError: true, isPending: false, progress: null, cancelledAt: 0 });
    expect(scrapeCourseData).toHaveBeenCalledTimes(5);
    expect(vi.mocked(scrapeCourseData).mock.calls[1][3]!.aborted).toBe(true);
  });

  it('keeps the stored list when cancelled and does not start again by itself', async () => {
    await startTwo();
    await act(async () => result.cancelRefresh());
    await settle();
    expect(result).toMatchObject({ isPending: false, isError: false, progress: null, vods: [STORED_VOD] });
    expect(result.cancelledAt).toBeGreaterThan(0);
    expect(await getLastRequestTime()).toBe(STALE_TIME);
    expect(vi.mocked(saveDataToStorage).mock.calls).toEqual([['refreshCancelledAt', result.cancelledAt]]);
    expect(scrapeCourseData).toHaveBeenCalledTimes(2);

    // 다시 열어도, 탭으로 돌아와도 한 시간은 쉰다
    chromeStore.refreshCancelledAt = result.cancelledAt;
    act(() => root.unmount());
    await startTwo();
    await act(async () => document.dispatchEvent(new Event('visibilitychange')));
    await settle();
    expect(scrapeCourseData).toHaveBeenCalledTimes(2);

    await act(async () => void result.refreshCourseData());
    expect(scrapeCourseData).toHaveBeenCalledTimes(4);
  });
});

const NOW_RANGE = '2024-01-01 00:00:00 ~ 2099-12-31 23:59:00';
const scrapeWith = (title: string, assignDue: string | null = '2099-01-01 00:00') => ({
  vodDataArray: [{ week: 1, subject: '1주차', title, url: `u-${title}`, range: NOW_RANGE, length: '10:00' }],
  vodAttendanceArray: [{ week: 1, title, isAttendance: 'X', weeklyAttendance: 'X' }],
  assignDataArray: [
    { title: '진행중 과제', url: 'a1', isSubmit: false, dueDate: assignDue },
    { title: '지난 과제', url: 'a2', isSubmit: false, dueDate: '2020-01-01 00:00' },
  ],
  quizDataArray: [],
  announcementArray: [],
  failed: [],
});
const savedOf = (key: string) =>
  vi
    .mocked(saveDataToStorage)
    .mock.calls.filter(([k]) => k === key)
    .at(-1)?.[1];

describe('useCourseData — 새로고침 결과 반영', () => {
  it('추적 과목의 새 데이터로 저장소를 교체하고, 화면에는 기간이 지난 과제를 빼고 보여 준다', async () => {
    vi.mocked(loadAutoRefresh).mockResolvedValue(true);
    // 추적하지 않는 과목(2)의 예전 데이터는 저장소에서 정리된다
    stored.vod = [STORED_VOD, { ...STORED_VOD, courseId: '2', title: '지난 학기' }];
    vi.mocked(scrapeCourseData).mockResolvedValue(scrapeWith('새 강의') as never);

    await mountAndLoad();

    expect((savedOf('vod') as Vod[]).map((v) => v.title)).toEqual(['새 강의']);
    expect((savedOf('assign') as { title: string }[]).map((a) => a.title)).toEqual(['진행중 과제', '지난 과제']);
    expect(result.vods.map((v) => v.title)).toEqual(['새 강의']);
    expect(result.assigns.map((a) => a.title)).toEqual(['진행중 과제']);
    expect(result.isPending).toBe(false);
    expect(result.remainingTime).toBe(0);
    expect(await getLastRequestTime()).toBeGreaterThan(STALE_TIME);
  });

  // #225: 중복 제거 키가 제목 기반이라 같은 주차·같은 제목 강의가 하나로 합쳐지면 안 된다
  it('같은 주차에 제목이 같은 강의가 여러 개면 모두 저장·표시한다', async () => {
    vi.mocked(loadAutoRefresh).mockResolvedValue(true);
    const vod = { week: 1, subject: '1주차', title: '같은 제목', range: NOW_RANGE, length: '10:00' };
    const att = { week: 1, title: '같은 제목', isAttendance: 'X', weeklyAttendance: 'X' };
    vi.mocked(scrapeCourseData).mockResolvedValue({
      ...EMPTY_SCRAPE,
      vodDataArray: [
        { ...vod, url: 'u-1' },
        { ...vod, url: 'u-2' },
      ],
      vodAttendanceArray: [att, att],
    } as never);

    await mountAndLoad();

    expect((savedOf('vod') as Vod[]).map((v) => v.url)).toEqual(['u-1', 'u-2']);
    expect(result.vods.map((v) => v.url)).toEqual(['u-1', 'u-2']);
  });

  it('가져오기에 실패하면 오류 상태로 두고 마지막 새로고침 시각을 지워 다음에 다시 시도하게 한다', async () => {
    vi.mocked(loadAutoRefresh).mockResolvedValue(true);
    vi.mocked(scrapeCourseData).mockRejectedValue(new Error('500'));

    await mountAndLoad();

    expect(result.isError).toBe(true);
    expect(result.isPending).toBe(false);
    expect(await getLastRequestTime()).toBeNull();
    expect(saveDataToStorage).not.toHaveBeenCalled();
  });

  it('캐시가 아직 유효하면 가져오지 않고 경과 시간(분)을 이어서 센다', async () => {
    vi.mocked(loadAutoRefresh).mockResolvedValue(true);
    await setLastRequestTime(Date.now() - 10 * 60_000);
    await mountAndLoad();

    expect(scrapeCourseData).not.toHaveBeenCalled();
    expect(Math.round(result.remainingTime)).toBe(10);
    expect(result.vods).toEqual([STORED_VOD]);
  });

  it('탭이 다시 보일 때 캐시가 만료됐으면 바로 새로고침한다', async () => {
    vi.mocked(loadAutoRefresh).mockResolvedValue(true);
    await setLastRequestTime(Date.now() - 10 * 60_000);
    await mountAndLoad();

    await setLastRequestTime(STALE_TIME);
    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
    await act(async () => document.dispatchEvent(new Event('visibilitychange')));
    await settle();
    visibility.mockRestore();

    expect(scrapeCourseData).toHaveBeenCalledTimes(1);
  });

  it('refreshes when the cache TTL expires on the timer', async () => {
    vi.mocked(loadAutoRefresh).mockResolvedValue(true);
    await setLastRequestTime(Date.now() - CACHE_TTL_MS + 60_000);
    vi.useFakeTimers();
    try {
      root = createRoot(document.createElement('div'));
      await act(async () => root.render(<Harness courses={[COURSE]} />));
      await act(async () => result.loadInitialData([COURSE]));
      expect(scrapeCourseData).not.toHaveBeenCalled();
      await act(() => vi.advanceTimersByTimeAsync(60_000));
      await act(() => vi.advanceTimersByTimeAsync(10));
      expect(scrapeCourseData).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });
});

// 다른 컨텍스트(다른 탭·패널)가 저장소에 쓴 상황. set 은 이벤트를 내지 않으므로 이벤트 유무를 테스트가 정한다
const writeElsewhere = (items: Record<string, unknown>) => chrome.storage.local.set(items);
const notify = (items: Record<string, unknown>) =>
  emitChange(Object.fromEntries(Object.entries(items).map(([k, v]) => [k, { newValue: v }])));
const OTHER_VOD = { ...STORED_VOD, title: 'from another context' };
const showTab = async () => {
  const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
  await act(async () => document.dispatchEvent(new Event('visibilitychange')));
  await settle();
  visibility.mockRestore();
};

describe('useCourseData — refresh dedupe across contexts', () => {
  beforeEach(() => {
    vi.mocked(loadAutoRefresh).mockResolvedValue(true);
  });

  it('does not scrape on timer expiry if another context refreshed within the TTL', async () => {
    await setLastRequestTime(Date.now() - CACHE_TTL_MS + 60_000);
    vi.useFakeTimers();
    try {
      root = createRoot(document.createElement('div'));
      await act(async () => root.render(<Harness courses={[COURSE]} />));
      await act(async () => result.loadInitialData([COURSE]));

      const otherTime = Date.now();
      writeElsewhere({ lastRequestTime: String(otherTime) });
      stored.vod = [OTHER_VOD];
      await act(() => vi.advanceTimersByTimeAsync(60_000));
      await act(() => vi.advanceTimersByTimeAsync(10));

      expect(scrapeCourseData).not.toHaveBeenCalled();
      expect(result.vods).toEqual([OTHER_VOD]);
      expect(result.refreshTime).toBe(otherTime);
      expect(Math.floor(result.remainingTime)).toBe(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it('does not scrape on visibility if another context refreshed within the TTL', async () => {
    await setLastRequestTime(Date.now() - 10 * 60_000);
    await mountAndLoad();

    const otherTime = Date.now() - 2 * 60_000;
    writeElsewhere({ lastRequestTime: String(otherTime) });
    await showTab();

    expect(scrapeCourseData).not.toHaveBeenCalled();
    expect(result.refreshTime).toBe(otherTime);
    expect(Math.floor(result.remainingTime)).toBe(2);
  });

  it('shows the stored list while an expired cache is being refreshed', async () => {
    vi.mocked(loadAutoRefresh).mockResolvedValue(true);
    let finish!: () => void;
    vi.mocked(scrapeCourseData).mockReturnValue(new Promise((r) => (finish = () => r(EMPTY_SCRAPE as never))));
    await mountAndLoad();
    expect(result.isPending).toBe(true);
    expect(result.vods).toEqual([STORED_VOD]);

    await act(async () => finish());
    expect(result.isPending).toBe(false);
    expect(result.vods).toEqual([]);
  });

  it('scrapes on a manual refresh even within the TTL', async () => {
    await setLastRequestTime(Date.now());
    await mountAndLoad();

    await act(async () => result.refreshCourseData());

    expect(scrapeCourseData).toHaveBeenCalledTimes(1);
  });

  it('runs one scrape when a refresh is started twice', async () => {
    await setLastRequestTime(Date.now());
    await mountAndLoad();

    await act(async () => {
      await Promise.all([result.refreshCourseData(), result.refreshCourseData()]);
    });

    expect(scrapeCourseData).toHaveBeenCalledTimes(1);
  });

  it('does not refresh after unmounting while the shared time is being read', async () => {
    await setLastRequestTime(Date.now() - 10 * 60_000);
    await mountAndLoad();
    await setLastRequestTime(STALE_TIME);

    const get = chrome.storage.local.get.bind(chrome.storage.local);
    const held: (() => void)[] = [];
    vi.spyOn(chrome.storage.local, 'get').mockImplementation(((keys: string[], cb: (r: object) => void) => {
      held.push(() => get(keys, cb));
    }) as never);
    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
    await act(async () => document.dispatchEvent(new Event('visibilitychange')));
    await act(async () => root.unmount());
    await act(async () => held.forEach((release) => release()));
    await settle();
    visibility.mockRestore();

    // 마지막 새로고침 시각과 취소 시각
    expect(held).toHaveLength(2);
    expect(scrapeCourseData).not.toHaveBeenCalled();
  });
});

describe('useCourseData — follows storage written by another context', () => {
  beforeEach(async () => {
    vi.mocked(loadAutoRefresh).mockResolvedValue(true);
    await setLastRequestTime(Date.now() - 10 * 60_000);
  });

  it('updates data and refresh time with the same tracked and display filters, without writing back', async () => {
    await mountAndLoad();
    const set = vi.spyOn(chrome.storage.local, 'set');
    const otherTime = Date.now() - 60_000;

    await notify({
      vod: [OTHER_VOD, { ...OTHER_VOD, courseId: '2' }],
      assign: [
        { courseId: '1', title: 'open', dueDate: '2099-01-01 00:00' },
        { courseId: '1', title: 'past', dueDate: '2020-01-01 00:00' },
      ],
      quiz: [{ courseId: '1', title: 'quiz', dueDate: null }],
      lastRequestTime: String(otherTime),
    });

    expect(result.vods).toEqual([OTHER_VOD]);
    expect(result.assigns.map((a) => a.title)).toEqual(['open']);
    expect(result.quizzes.map((q) => q.title)).toEqual(['quiz']);
    expect(result.refreshTime).toBe(otherTime);
    expect(Math.floor(result.remainingTime)).toBe(1);
    expect(set).not.toHaveBeenCalled();
    expect(saveDataToStorage).not.toHaveBeenCalled();
  });

  it('keeps the same state when the value only differs in key order', async () => {
    await mountAndLoad();
    const before = result.vods;

    await notify({ vod: [Object.fromEntries(Object.entries(STORED_VOD).reverse())] });

    expect(result.vods).toBe(before);
  });

  it('ignores changes while this context is refreshing', async () => {
    await mountAndLoad();
    let finish!: () => void;
    vi.mocked(scrapeCourseData).mockImplementation(
      () => new Promise((resolve) => (finish = () => resolve(scrapeWith('mine') as never)))
    );
    await act(async () => void result.refreshCourseData());
    const { refreshTime } = result;

    await notify({ vod: [OTHER_VOD], lastRequestTime: String(Date.now()) });
    expect(result.vods).toEqual([STORED_VOD]);
    expect(result.refreshTime).toBe(refreshTime);

    await act(async () => finish());
    expect(result.vods.map((v) => v.title)).toEqual(['mine']);
  });

  it('shows stored data after a failed refresh, so changes ignored during it are not lost', async () => {
    await mountAndLoad();
    vi.mocked(scrapeCourseData).mockRejectedValue(new Error('500'));
    stored.vod = [OTHER_VOD];

    await act(async () => result.refreshCourseData());

    expect(result.vods).toEqual([OTHER_VOD]);
  });
});

describe('useCourseData — 과목 추가·제거', () => {
  const COURSE2: CourseBase = { courseId: '2', courseTitle: '운영체제', prof: '교수' };

  async function mountOnly() {
    vi.mocked(loadAutoRefresh).mockResolvedValue(false);
    root = createRoot(document.createElement('div'));
    await act(async () => root.render(<Harness courses={[COURSE, COURSE2]} />));
  }

  it('추가한 과목의 데이터를 중복 없이 저장·표시하고, 첫 추가면 새로고침 시각을 기록한다', async () => {
    vi.mocked(scrapeCourseData).mockResolvedValue(scrapeWith('OS 1강') as never);
    await mountOnly();

    await act(async () => result.addCourseData(COURSE2));
    await act(async () => result.addCourseData(COURSE2));

    expect(scrapeCourseData).toHaveBeenCalledWith('2', undefined, undefined, expect.any(AbortSignal));
    expect((savedOf('vod') as Vod[]).map((v) => [v.courseId, v.title])).toEqual([
      ['1', '저장된 강의'],
      ['2', 'OS 1강'],
    ]);
    expect(result.vods.map((v) => v.title)).toEqual(['OS 1강']);
    expect(result.assigns.map((a) => a.title)).toEqual(['진행중 과제']);
    expect(result.pendingCourseIds.size).toBe(0);
    expect(result.refreshTime).not.toBeNull();
  });

  it('추가 중 가져오기에 실패해도 대기 표시를 정리한다', async () => {
    vi.mocked(scrapeCourseData).mockRejectedValue(new Error('x'));
    await mountOnly();
    await act(async () => result.addCourseData(COURSE2));
    expect(result.pendingCourseIds.size).toBe(0);
    expect(result.vods).toEqual([]);
  });

  it('제거한 과목의 데이터를 저장소와 화면에서 지운다', async () => {
    vi.mocked(scrapeCourseData).mockResolvedValue(scrapeWith('OS 1강') as never);
    await mountOnly();
    await act(async () => result.addCourseData(COURSE2));

    stored.assign = [{ courseId: '2', title: 'x' }];
    stored.quiz = [{ courseId: '1', title: 'q' }];
    await act(async () => result.removeCourseData('2'));

    expect(savedOf('vod')).toEqual([STORED_VOD]);
    expect(savedOf('assign')).toEqual([]);
    expect(savedOf('quiz')).toEqual([{ courseId: '1', title: 'q' }]);
    expect(result.vods).toEqual([]);
    expect(result.assigns).toEqual([]);
  });

  it('자동 새로고침 설정을 바꾸면 저장한다', async () => {
    await mountOnly();
    const { saveAutoRefreshMode } = await import('@/lib/autoRefreshSetting');
    await act(async () => result.setAutoRefreshMode('on'));
    expect(result.autoRefresh).toBe(true);
    expect(saveAutoRefreshMode).toHaveBeenCalledWith('on');
  });
});

describe('useCourseData — partially failed refresh', () => {
  const COURSE2: CourseBase = { courseId: '2', courseTitle: '운영체제', prof: '교수' };
  const assignOf = (courseId: string, title: string) => ({ courseId, title, url: title, dueDate: '2099-01-01 00:00' });
  const NOTICE = { courseId: '1', courseTitle: '자료구조', title: 'old notice', url: 'n1', date: '2024-01-01' };
  const titles = (items: unknown) => (items as { title: string }[]).map((x) => x.title);
  const failing = (...failed: string[]) => ({ ...EMPTY_SCRAPE, failed }) as never;

  async function mountShowingStored(courses: CourseBase[] = [COURSE]) {
    vi.mocked(loadAutoRefresh).mockResolvedValue(false);
    root = createRoot(document.createElement('div'));
    await act(async () => root.render(<Harness courses={courses} />));
    await act(async () => result.loadInitialData(courses));
    await settle();
  }

  beforeEach(() => {
    stored.assign = [assignOf('1', 'stored assign')];
    stored.announcements = [NOTICE];
  });

  it('keeps stored and shown assigns when the assign page failed, while replacing vods', async () => {
    await mountShowingStored();
    vi.mocked(scrapeCourseData).mockResolvedValue({
      ...scrapeWith('new vod'),
      assignDataArray: [],
      failed: ['assign'],
    } as never);

    await act(async () => result.refreshCourseData());

    expect(titles(savedOf('assign'))).toEqual(['stored assign']);
    expect(titles(result.assigns)).toEqual(['stored assign']);
    expect(titles(savedOf('vod'))).toEqual(['new vod']);
    expect(titles(result.vods)).toEqual(['new vod']);
  });

  it('clears old items when a successful read returns an empty list', async () => {
    await mountShowingStored();

    await act(async () => result.refreshCourseData());

    expect(savedOf('assign')).toEqual([]);
    expect(result.assigns).toEqual([]);
    expect(savedOf('announcements')).toEqual([]);
  });

  it('replaces only the course that was read when another course failed', async () => {
    stored.assign = [assignOf('1', 'first'), assignOf('2', 'second')];
    await mountShowingStored([COURSE, COURSE2]);
    vi.mocked(scrapeCourseData).mockImplementation(async (id) => failing(...(id === '1' ? ['assign'] : [])));

    await act(async () => result.refreshCourseData());

    expect(titles(savedOf('assign'))).toEqual(['first']);
    expect(titles(result.assigns)).toEqual(['first']);
  });

  it('still drops a failed course that is no longer tracked', async () => {
    stored.assign = [assignOf('1', 'first'), assignOf('2', 'second')];
    await mountShowingStored([COURSE, COURSE2]);
    let finish!: () => void;
    vi.mocked(scrapeCourseData).mockImplementation(
      () => new Promise((resolve) => (finish = () => resolve(failing('vod', 'assign', 'quiz', 'announcement'))))
    );
    await act(async () => void result.refreshCourseData([COURSE]));
    await act(async () => root.render(<Harness courses={[COURSE2]} />));
    await act(async () => finish());

    expect(titles(savedOf('assign'))).toEqual(['second']);
    expect(savedOf('vod')).toEqual([]);
    expect(savedOf('announcements')).toEqual([]);
  });

  it('keeps announcements when the announcement page failed', async () => {
    await mountShowingStored();
    vi.mocked(scrapeCourseData).mockResolvedValue(failing('announcement'));

    await act(async () => result.refreshCourseData());

    expect(savedOf('announcements')).toEqual([NOTICE]);
  });

  it('does not replace announcements when adding a course whose announcement page failed', async () => {
    await mountShowingStored();
    vi.mocked(scrapeCourseData).mockResolvedValue(failing('announcement'));

    await act(async () => result.addCourseData(COURSE));

    expect(savedOf('announcements')).toBeUndefined();
  });

  it('stores absence counts on a full refresh, keeping unread courses and dropping untracked ones', async () => {
    stored.absences = { '1': 1, '2': 2, '7': 3 };
    await mountShowingStored([COURSE, COURSE2]);
    vi.mocked(scrapeCourseData).mockImplementation(async (id) =>
      id === '1'
        ? ({ ...EMPTY_SCRAPE, absenceCount: 4 } as never)
        : ({ ...EMPTY_SCRAPE, absenceCount: null, failed: ['vod'] } as never)
    );

    await act(async () => result.refreshCourseData());

    expect(savedOf('absences')).toEqual({ '1': 4, '2': 2 });
  });

  it('updates the absence count of an added course and drops that of a removed one', async () => {
    stored.absences = { '1': 1, '2': 2 };
    await mountShowingStored();
    vi.mocked(scrapeCourseData).mockResolvedValue({ ...EMPTY_SCRAPE, absenceCount: null } as never);

    await act(async () => result.addCourseData(COURSE));
    expect(savedOf('absences')).toEqual({ '2': 2 });

    await act(async () => result.removeCourseData('2'));
    expect(savedOf('absences')).toEqual({ '1': 1 });
  });
});
