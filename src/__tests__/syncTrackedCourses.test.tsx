import { act } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { parseCoursesFromDOM } from '@dotbugi/lms-parser';

import { useGetCourses } from '@/hooks/useGetCourses';
import { injectCourseToggles } from '@/lib/injectCourseToggles';
import type { CourseBase } from '@/types';
import { renderHook } from './renderHook';

vi.mock('@dotbugi/lms-parser', () => ({ parseCoursesFromDOM: vi.fn() }));

const LATENCY = 10;
const NEW_SEMESTER: CourseBase[] = ['1', '2'].map((id) => ({ courseId: id, courseTitle: id, prof: 'P' }));
let store: Record<string, unknown>;

/** 요청을 보낸 순서대로 처리하고 늦게 답한다. 실제 chrome.storage 처럼 두 코드의 읽기·쓰기가 엇갈린다 */
function delayedStorage() {
  const handle = (fn: () => void) => setTimeout(fn, LATENCY / 2);
  const get = (keys: string[], callback: (result: object) => void) =>
    handle(() => {
      const result = Object.fromEntries(keys.map((key) => [key, store[key]]));
      setTimeout(() => callback(result), LATENCY / 2);
    });
  const set = (items: object, callback?: () => void) => {
    handle(() => {
      Object.assign(store, items);
      callback?.();
    });
  };
  return { runtime: {}, storage: { local: { get, set }, onChanged: { addListener() {}, removeListener() {} } } };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('chrome', delayedStorage());
  vi.mocked(parseCoursesFromDOM).mockReturnValue(NEW_SEMESTER);
});
afterEach(() => vi.useRealTimers());

it.each(Array.from({ length: 31 }, (_, delay) => delay))(
  'tracks the courses of a new semester when the dashboard starts %i ms after the toggles',
  async (delay) => {
    store = { trackedCourseIds: ['old'], knownCourseIds: ['old'] };

    injectCourseToggles();
    await vi.advanceTimersByTimeAsync(delay);
    await renderHook(useGetCourses, undefined);
    await act(() => vi.advanceTimersByTimeAsync(LATENCY * 10));

    expect(store.trackedCourseIds).toEqual(['1', '2']);
    expect(store.knownCourseIds).toEqual(['old', '1', '2']);
  }
);

it('keeps a course off when the user has turned it off', async () => {
  store = { trackedCourseIds: ['1'], knownCourseIds: ['1', '2'] };

  injectCourseToggles();
  await renderHook(useGetCourses, undefined);
  await act(() => vi.advanceTimersByTimeAsync(LATENCY * 10));

  expect(store.trackedCourseIds).toEqual(['1']);
});
