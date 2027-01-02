import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { refreshAttendanceLater } from '@/lib/refreshAttendance';
import { makeVod } from './playerStubs';
import { stubChromeStorage } from './renderHook';

const scrape = vi.hoisted(() => vi.fn());
vi.mock('@/lib/fetchCourseData', () => ({ scrapeCourseData: scrape }));

const store: Record<string, unknown> = {};
const LIST = [makeVod(1), makeVod(2, { courseId: 'c1' }), makeVod(3)];

/** LMS 에서 다시 읽은 c1 강좌 */
const scraped = (attendance: Record<number, string>) => {
  const ids = Object.keys(attendance).map(Number);
  return {
    vodDataArray: ids.map((id) => {
      const { week, subject, title, url, range, length } = makeVod(id);
      return { week, subject, title, url, range, length };
    }),
    vodAttendanceArray: ids.map((id) => ({
      title: `vod ${id}`,
      week: id,
      isAttendance: attendance[id],
      weeklyAttendance: attendance[id],
    })),
  };
};
const saved = () => (store.vod as typeof LIST).map((vod) => vod.isAttendance);

beforeEach(() => {
  vi.useFakeTimers();
  Object.keys(store).forEach((k) => delete store[k]);
  store.vod = LIST;
  vi.stubGlobal('chrome', stubChromeStorage(store).chromeStub);
  scrape.mockReset().mockResolvedValue(scraped({ 1: 'O', 2: 'X' }));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('refreshAttendanceLater', () => {
  it('saves the new attendance once the LMS had time to record it', async () => {
    refreshAttendanceLater(LIST[0]);
    await vi.advanceTimersByTimeAsync(59_000);
    expect(scrape).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1_000);
    expect(scrape.mock.calls[0][0]).toBe('c1');
    expect(saved()).toEqual(['O', 'X', 'X']);
  });

  it('reads a course once when several of its lectures end close together', async () => {
    refreshAttendanceLater(LIST[0]);
    await vi.advanceTimersByTimeAsync(30_000);
    refreshAttendanceLater(LIST[1]);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(scrape).toHaveBeenCalledTimes(1);
  });

  it('reads every course that had a lecture end', async () => {
    refreshAttendanceLater(LIST[0]);
    refreshAttendanceLater(LIST[2]);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(scrape.mock.calls.map(([id]) => id)).toEqual(['c1', 'c3']);
  });

  it('keeps the saved lectures when the LMS returns nothing or fails', async () => {
    scrape.mockResolvedValueOnce(scraped({}));
    refreshAttendanceLater(LIST[0]);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(store.vod).toEqual(LIST);

    scrape.mockRejectedValueOnce(new Error('offline'));
    refreshAttendanceLater(LIST[0]);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(store.vod).toEqual(LIST);
  });

  it('does not bring back a course that was turned off while reading', async () => {
    scrape.mockImplementationOnce(async () => {
      store.vod = [LIST[2]];
      return scraped({ 1: 'O' });
    });
    refreshAttendanceLater(LIST[0]);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(store.vod).toEqual([LIST[2]]);
  });
});
