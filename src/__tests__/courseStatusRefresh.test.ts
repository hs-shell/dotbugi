import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { injectCourseStatus } from '@/lib/courseStatus';
import { scrapeCourseData } from '@/lib/fetchCourseData';
import { loadAutoRefresh } from '@/lib/autoRefreshSetting';
import {
  isFetchCacheValid,
  load,
  loadAllData,
  loadCourseData,
  loadSessionCourseData,
  saveCourseData,
  saveSessionCourseData,
  setFetchCache,
} from '@/lib/courseStatus/storage';
import { injectBadgesIntoDOM } from '@/lib/courseStatus/badge';
import { hideStatusBar, showStatusBar } from '@/lib/courseStatus/statusBar';
import { removeAutoRefreshBanner } from '@/lib/autoRefreshBanner';
import { stubChromeStorage } from './renderHook';

vi.mock('@/lib/fetchCourseData', () => ({ scrapeCourseData: vi.fn() }));
vi.mock('@/lib/autoRefreshSetting', () => ({ loadAutoRefresh: vi.fn() }));
vi.mock('@/lib/courseStatus/badge', () => ({ injectBadgesIntoDOM: vi.fn() }));
vi.mock('@/lib/courseStatus/currentWeek', () => ({ highlightCurrentWeek: vi.fn() }));
vi.mock('@/lib/courseStatus/injectDownloadButtons', () => ({ injectDownloadButtons: vi.fn() }));
vi.mock('@/lib/courseStatus/statusBar', () => ({ showStatusBar: vi.fn(), hideStatusBar: vi.fn() }));
vi.mock('@/lib/courseStatus/storage', () => ({
  load: vi.fn(),
  loadCourseData: vi.fn(),
  loadAllData: vi.fn(async () => ({ vods: [], assigns: [], quizzes: [] })),
  saveCourseData: vi.fn(),
  saveSessionCourseData: vi.fn(),
  loadSessionCourseData: vi.fn(() => null),
  isFetchCacheValid: vi.fn(() => false),
  setFetchCache: vi.fn(),
}));

const COURSE_ID = '42';
const STORED_VOD = { courseId: COURSE_ID, title: '저장된 강의' };
const EMPTY_SCRAPE = {
  vodDataArray: [],
  vodAttendanceArray: [],
  assignDataArray: [],
  quizDataArray: [],
  announcementArray: [],
  failed: [],
};

const chromeStore: Record<string, unknown> = {};
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const bannerLink = () => document.querySelector<HTMLAnchorElement>('#dotbugi-auto-refresh-banner a');

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('chrome', stubChromeStorage(chromeStore).chromeStub);
  removeAutoRefreshBanner();
  window.history.pushState({}, '', `/course/view.php?id=${COURSE_ID}`);
  // 추적 중인 과목
  vi.mocked(load).mockImplementation(async (key: string) => (key === 'trackedCourseIds' ? [COURSE_ID] : null));
  vi.mocked(loadCourseData).mockResolvedValue({
    vods: [STORED_VOD],
    assigns: [],
    quizzes: [],
    hiddenUrls: new Set(),
  } as never);
});

describe('강의 상세 페이지 — 자동 새로고침 꺼짐', () => {
  it('저장된 데이터만 표시하고 조회하지 않으며, 배너의 새로고침 링크로 수동 조회한다', async () => {
    vi.mocked(loadAutoRefresh).mockResolvedValue(false);
    vi.mocked(scrapeCourseData).mockResolvedValue(EMPTY_SCRAPE as never);

    await injectCourseStatus();
    await flush();

    expect(injectBadgesIntoDOM).toHaveBeenCalledWith([STORED_VOD], [], [], expect.any(Set));
    expect(scrapeCourseData).not.toHaveBeenCalled();
    expect(showStatusBar).not.toHaveBeenCalled();

    bannerLink()!.click();
    await flush();
    await flush();

    expect(scrapeCourseData).toHaveBeenCalledWith(COURSE_ID, [], false, expect.any(AbortSignal));
    expect(saveCourseData).toHaveBeenCalledOnce();
    expect(bannerLink()).not.toBeNull();
  });
});

describe('course page — manual refresh banner time', () => {
  afterEach(() => {
    delete chromeStore.lastRequestTime;
  });

  it('shows the stored last refresh time', async () => {
    vi.mocked(loadAutoRefresh).mockResolvedValue(false);
    chromeStore.lastRequestTime = String(Date.now());

    await injectCourseStatus();
    await flush();

    expect(bannerLink()!.parentElement!.textContent).toContain('autoRefresh.banner.last');
  });
});

describe('강의 상세 페이지 — 페이지 이동 시 중단', () => {
  it('조회 중 페이지를 떠나면 요청을 중단하고, 저장·오류 표시 없이 상태 바를 원래대로 숨긴다', async () => {
    vi.mocked(loadAutoRefresh).mockResolvedValue(true);
    vi.mocked(scrapeCourseData).mockImplementation(async (_id, _q, _c, signal) => {
      window.dispatchEvent(new Event('beforeunload'));
      signal!.throwIfAborted();
      return EMPTY_SCRAPE as never;
    });

    await injectCourseStatus();
    await flush();
    await flush();

    expect(scrapeCourseData).toHaveBeenCalled();
    expect(saveCourseData).not.toHaveBeenCalled();
    expect(showStatusBar).not.toHaveBeenCalledWith('error', expect.any(Function));
    expect(hideStatusBar).toHaveBeenCalled();
  });
});

describe('강의 상세 페이지 — 자동 새로고침 켜짐', () => {
  beforeEach(() => {
    vi.mocked(loadAutoRefresh).mockResolvedValue(true);
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('강의 페이지가 아니면 아무것도 하지 않는다', async () => {
    window.history.pushState({}, '', '/my/');
    await injectCourseStatus();
    expect(load).not.toHaveBeenCalled();
  });

  it('추적 과목은 저장 데이터를 먼저 보여 준 뒤 새로 조회해 저장하고, 강의 제목·교수를 페이지에서 읽는다', async () => {
    document.body.innerHTML =
      '<div class="course-header"><h4 class="media-heading"> 김교수 </h4></div><div class="coursename"><h1><a> 자료구조 </a></h1></div>';
    vi.mocked(scrapeCourseData).mockResolvedValue({
      ...EMPTY_SCRAPE,
      assignDataArray: [{ title: '과제', url: 'a', isSubmit: false, dueDate: null }],
    } as never);

    await injectCourseStatus();
    await flush();

    expect(injectBadgesIntoDOM).toHaveBeenNthCalledWith(1, [STORED_VOD], [], [], expect.any(Set));
    expect(vi.mocked(saveCourseData).mock.calls[0][2]).toEqual([
      {
        courseId: COURSE_ID,
        courseTitle: '자료구조',
        prof: '김교수',
        title: '과제',
        url: 'a',
        isSubmit: false,
        dueDate: null,
      },
    ]);
    expect(setFetchCache).toHaveBeenCalledWith(COURSE_ID);
    expect(showStatusBar).toHaveBeenLastCalledWith('success');
  });

  it('추적하지 않는 과목은 결과를 탭 sessionStorage 에만 임시 저장한다', async () => {
    vi.mocked(load).mockResolvedValue(null);
    vi.mocked(scrapeCourseData).mockResolvedValue(EMPTY_SCRAPE as never);

    await injectCourseStatus();
    await flush();

    expect(saveSessionCourseData).toHaveBeenCalledWith(COURSE_ID, [], [], []);
    expect(saveCourseData).not.toHaveBeenCalled();
  });

  it('조회에 실패하면 오류 상태 바를 띄운다', async () => {
    vi.mocked(scrapeCourseData).mockRejectedValue(new Error('500'));
    await injectCourseStatus();
    await flush();
    expect(showStatusBar).toHaveBeenLastCalledWith('error', expect.any(Function));
  });

  it('뒤로/앞으로 이동이고 캐시가 유효하면 저장 데이터만 보여 주고 다시 조회하지 않는다', async () => {
    vi.mocked(isFetchCacheValid).mockReturnValueOnce(true);
    await injectCourseStatus();
    await flush();

    expect(injectBadgesIntoDOM).toHaveBeenCalledTimes(1);
    expect(scrapeCourseData).not.toHaveBeenCalled();
  });

  it('추적하지 않는 과목도 탭 캐시가 있으면 그것으로 보여 주고 다시 조회하지 않는다', async () => {
    vi.mocked(load).mockImplementation(async (key: string) => (key === 'hiddenTaskUrls' ? ['h'] : null));
    vi.mocked(isFetchCacheValid).mockReturnValueOnce(true);
    vi.mocked(loadSessionCourseData).mockReturnValueOnce({ vods: [], assigns: [], quizzes: [] });

    await injectCourseStatus();
    await flush();

    expect(injectBadgesIntoDOM).toHaveBeenCalledWith([], [], [], new Set(['h']));
    expect(scrapeCourseData).not.toHaveBeenCalled();
  });
});

describe('course page — partially failed read', () => {
  const OLD_ASSIGN = { courseId: COURSE_ID, title: 'old assign' };
  const OTHER_ASSIGN = { courseId: '7', title: 'other course' };
  const NOTICE = { courseId: COURSE_ID, courseTitle: '', title: 'old notice', url: 'n1', date: '2024-01-01' };

  beforeEach(() => {
    vi.mocked(loadAutoRefresh).mockResolvedValue(true);
    chromeStore.announcements = [NOTICE];
    vi.mocked(scrapeCourseData).mockResolvedValue({ ...EMPTY_SCRAPE, failed: ['assign', 'announcement'] } as never);
  });

  afterEach(() => {
    delete chromeStore.announcements;
    delete chromeStore.absences;
  });

  it('keeps the stored items of a failed kind for a tracked course, in storage and badges', async () => {
    const all = { vods: [STORED_VOD], assigns: [OLD_ASSIGN, OTHER_ASSIGN], quizzes: [] };
    vi.mocked(loadAllData).mockResolvedValueOnce(all as never);

    await injectCourseStatus();
    await flush();
    await flush();

    expect(saveCourseData).toHaveBeenCalledWith(COURSE_ID, [], [OLD_ASSIGN], [], all);
    expect(injectBadgesIntoDOM).toHaveBeenLastCalledWith([], [OLD_ASSIGN], [], expect.any(Set));
    expect(chromeStore.announcements).toEqual([NOTICE]);
    expect(setFetchCache).toHaveBeenCalledWith(COURSE_ID);
    expect(showStatusBar).toHaveBeenLastCalledWith('success');
  });

  it('stores the absence count of a tracked course only when the course page was read', async () => {
    chromeStore.absences = { [COURSE_ID]: 2 };
    await injectCourseStatus();
    await flush();
    await flush();
    expect(chromeStore.absences).toEqual({ [COURSE_ID]: 2 });

    vi.mocked(scrapeCourseData).mockResolvedValue({ ...EMPTY_SCRAPE, absenceCount: 5 } as never);
    await injectCourseStatus();
    await flush();
    await flush();
    expect(chromeStore.absences).toEqual({ [COURSE_ID]: 5 });
  });

  it('keeps the session items of a failed kind for an untracked course', async () => {
    vi.mocked(load).mockResolvedValue(null);
    vi.mocked(loadSessionCourseData).mockReturnValueOnce({
      vods: [STORED_VOD],
      assigns: [OLD_ASSIGN],
      quizzes: [],
    } as never);

    await injectCourseStatus();
    await flush();

    expect(saveSessionCourseData).toHaveBeenCalledWith(COURSE_ID, [], [OLD_ASSIGN], []);
    expect(injectBadgesIntoDOM).toHaveBeenLastCalledWith([], [OLD_ASSIGN], [], expect.any(Set));
  });
});
