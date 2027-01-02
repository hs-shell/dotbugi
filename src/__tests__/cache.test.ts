import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  getLastRequestTime,
  setLastRequestTime,
  clearLastRequestTime,
  CACHE_TTL_MS,
  CACHE_TTL_MINUTES,
  REFRESH_INTERVAL_MS,
} from '@/lib/cache';
import { stubChromeStorage } from './renderHook';

const store: Record<string, unknown> = {};

describe('cache', () => {
  beforeEach(() => {
    Object.keys(store).forEach((k) => delete store[k]);
    vi.stubGlobal('chrome', stubChromeStorage(store).chromeStub);
  });

  it('초기 상태에서 null 반환', async () => {
    expect(await getLastRequestTime()).toBeNull();
  });

  it('setLastRequestTime 후 getLastRequestTime 반환', async () => {
    await setLastRequestTime(1000);
    expect(await getLastRequestTime()).toBe(1000);
  });

  it('clearLastRequestTime 후 null 반환', async () => {
    await setLastRequestTime(1000);
    await clearLastRequestTime();
    expect(await getLastRequestTime()).toBeNull();
  });

  it('큰 타임스탬프도 정확히 저장/반환', async () => {
    const ts = Date.now();
    await setLastRequestTime(ts);
    expect(await getLastRequestTime()).toBe(ts);
  });

  it('덮어쓰기가 동작', async () => {
    await setLastRequestTime(100);
    await setLastRequestTime(200);
    expect(await getLastRequestTime()).toBe(200);
  });
});

describe('cache storage', () => {
  beforeEach(() => {
    Object.keys(store).forEach((k) => delete store[k]);
    vi.stubGlobal('chrome', stubChromeStorage(store).chromeStub);
  });

  it('keeps the time only in chrome.storage.local, as a string', async () => {
    localStorage.clear();
    await setLastRequestTime(1000);
    expect(store.lastRequestTime).toBe('1000');
    expect(localStorage.getItem('lastRequestTime')).toBeNull();
    await clearLastRequestTime();
    expect('lastRequestTime' in store).toBe(false);
  });
});

describe('cache constants', () => {
  it('REFRESH_INTERVAL_MS = 60초', () => {
    expect(REFRESH_INTERVAL_MS).toBe(60_000);
  });

  it('CACHE_TTL_MINUTES = 60분', () => {
    expect(CACHE_TTL_MINUTES).toBe(60);
  });

  it('CACHE_TTL_MS = 60분 * 60초 * 1000', () => {
    expect(CACHE_TTL_MS).toBe(CACHE_TTL_MINUTES * REFRESH_INTERVAL_MS);
  });
});
