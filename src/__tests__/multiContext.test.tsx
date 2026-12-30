import { act } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { parseCoursesFromDOM } from '@dotbugi/lms-parser';

import { useTrackedCourseData } from '@/hooks/useTrackedCourseData';
import { scrapeCourseData } from '@/lib/fetchCourseData';
import type { CourseBase } from '@/types';
import { renderHook, stubChromeStorage } from './renderHook';

vi.mock('@dotbugi/lms-parser', () => ({ parseCoursesFromDOM: vi.fn() }));
vi.mock('@/lib/fetchCourseData', () => ({ scrapeCourseData: vi.fn() }));

const COURSE: CourseBase = { courseId: '1', courseTitle: 'A', prof: '' };
const VOD = { courseId: '1', title: 'vod', url: 'v', range: '2024-01-01 00:00:00 ~ 2099-12-31 23:59:00' };
const ASSIGN = { courseId: '1', title: 'assign', url: 'a', dueDate: null };
const QUIZ = { courseId: '1', title: 'quiz', url: 'q', dueDate: null };
const NOTIFICATIONS = {
  notifications: [],
  pushNotification: vi.fn(() => 'id'),
  updateNotification: vi.fn(),
  dismissNotification: vi.fn(),
};

let store: Record<string, unknown>;

beforeEach(() => {
  vi.clearAllMocks();
  store = {
    courses: JSON.stringify([COURSE]),
    trackedCourseIds: ['1'],
    knownCourseIds: ['1'],
    vod: [VOD],
    assign: [ASSIGN],
    quiz: [QUIZ],
    lastRequestTime: String(Date.now()),
  };
  vi.stubGlobal('chrome', stubChromeStorage(store, { emitOnSet: true }).chromeStub);
});

const mount = () => renderHook(useTrackedCourseData, NOTIFICATIONS);
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 10)));

function expectStoredDataKept() {
  expect(store.courses).toBe(JSON.stringify([COURSE]));
  expect(store.trackedCourseIds).toEqual(['1']);
  expect(store.knownCourseIds).toEqual(['1']);
  expect(store.vod).toEqual([VOD]);
  expect(store.assign).toEqual([ASSIGN]);
  expect(store.quiz).toEqual([QUIZ]);
}

describe('a page without a course list next to another context', () => {
  it('does not wipe tracked courses or stored data', async () => {
    vi.mocked(parseCoursesFromDOM).mockReturnValue([COURSE]);
    const panel = await mount();
    await settle();

    vi.mocked(parseCoursesFromDOM).mockReturnValue([]);
    const other = await mount();
    await settle();

    expectStoredDataKept();
    expect(panel.result.current.vods).toEqual([VOD]);
    expect(other.result.current.isPending).toBe(false);
  });

  it('does not wipe stored data when it refreshes', async () => {
    vi.mocked(parseCoursesFromDOM).mockReturnValue([]);
    const { result } = await mount();
    const before = store.lastRequestTime;

    await act(async () => result.current.refreshCourseData());
    await settle();

    expectStoredDataKept();
    expect(scrapeCourseData).not.toHaveBeenCalled();
    expect(store.lastRequestTime).toBe(before);
  });
});
