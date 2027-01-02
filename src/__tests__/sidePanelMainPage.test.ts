import { afterEach, describe, expect, it, vi } from 'vitest';

import { loadMainPage } from '@/lib/sidePanel/loadMainPage';

const respond = (response: Partial<Response>) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => response as Response)
  );
const page = (html: string) => ({ ok: true, status: 200, text: async () => html });

describe('loadMainPage', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('returns the parsed main page', async () => {
    respond(page('<ul class="my-course-lists"></ul>'));
    const result = await loadMainPage();
    expect(result.status).toBe('ready');
  });

  it('is logged out on a redirect', async () => {
    respond({ type: 'opaqueredirect', status: 0, ok: false });
    expect(await loadMainPage()).toEqual({ status: 'loggedOut' });
  });

  it('is logged out on a login form answered with 200', async () => {
    respond(page('<form action="/login/index.php"><input type="password"></form>'));
    expect(await loadMainPage()).toEqual({ status: 'loggedOut' });
  });

  it.each([
    ['a network error', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['a server error', async () => ({ ok: false, status: 500 }) as Response],
  ])('does not report %s as logged out', async (_name, fetchImpl) => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', vi.fn(fetchImpl));
    const result = loadMainPage();
    await vi.runAllTimersAsync();
    expect(await result).toEqual({ status: 'error' });
  });
});
