import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { deleteCalendarEvents } from '@/lib/deleteCalendarEvents';

import { reply } from './calendarFixtures';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** id 별로 응답 상태를 차례로 돌려준다 */
async function run(ids: string[], statuses: Record<string, number[]> = {}) {
  const calls: string[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit) => {
      expect(init.method).toBe('DELETE');
      const id = decodeURIComponent(url.split('/events/')[1]);
      calls.push(id);
      return reply(statuses[id]?.shift() ?? 204);
    })
  );
  const promise = deleteCalendarEvents(ids, 'tok');
  await vi.runAllTimersAsync();
  return { result: await promise, calls };
}

describe('deleting calendar events', () => {
  it('sends DELETE for exactly the given ids', async () => {
    const { result, calls } = await run(['a', 'b', 'c']);
    expect(calls).toEqual(['a', 'b', 'c']);
    expect(result).toEqual({ deleted: 3, failed: 0, tokenExpired: false });
  });

  it.each([404, 410])('counts %i as deleted', async (status) => {
    const { result, calls } = await run(['a'], { a: [status] });
    expect(calls).toEqual(['a']);
    expect(result).toEqual({ deleted: 1, failed: 0, tokenExpired: false });
  });

  it.each([403, 429, 500])('retries %i once', async (status) => {
    const { result, calls } = await run(['a'], { a: [status] });
    expect(calls).toEqual(['a', 'a']);
    expect(result).toEqual({ deleted: 1, failed: 0, tokenExpired: false });
  });

  it('counts what still fails after the retry', async () => {
    const { result, calls } = await run(['a', 'b'], { b: [429, 429] });
    expect(calls).toEqual(['a', 'b', 'b']);
    expect(result).toEqual({ deleted: 1, failed: 1, tokenExpired: false });
  });

  it('stops sending after a 401', async () => {
    const { result, calls } = await run(['a', 'b', 'c', 'd'], { b: [401] });
    expect(calls).toEqual(['a', 'b']);
    expect(result).toEqual({ deleted: 1, failed: 3, tokenExpired: true });
  });

  it('reports a 401 that happens during the retry', async () => {
    const { result } = await run(['a'], { a: [500, 401] });
    expect(result).toEqual({ deleted: 0, failed: 1, tokenExpired: true });
  });
});
