import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { enlargeNextAuthWindow } from '@/lib/authWindow';

const listeners = new Set<(w: object) => void>();
const update = vi.fn(async () => ({}));
let browser = { left: 100, top: 50, width: 1440, height: 900 };
const open = async (w: object) => {
  listeners.forEach((listener) => listener(w));
  await vi.advanceTimersByTimeAsync(0);
};
const popup = { id: 7, type: 'popup', width: 800, height: 600 };

beforeEach(() => {
  vi.useFakeTimers();
  listeners.clear();
  update.mockClear();
  browser = { left: 100, top: 50, width: 1440, height: 900 };
  vi.stubGlobal('chrome', {
    windows: {
      onCreated: {
        addListener: (l: (w: object) => void) => listeners.add(l),
        removeListener: (l: (w: object) => void) => listeners.delete(l),
      },
      getLastFocused: async () => browser,
      update,
    },
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('sign-in window size', () => {
  it('enlarges only the first popup and centers it on the browser', async () => {
    enlargeNextAuthWindow();
    await open({ id: 1, type: 'normal' });
    expect(update).not.toHaveBeenCalled();
    await open(popup);
    await open({ ...popup, id: 8 });
    expect(update.mock.calls).toEqual([[7, { width: 1040, height: 800, left: 300, top: 100 }]]);
  });

  it('never makes the popup smaller, even over a small browser window', async () => {
    browser = { left: 0, top: 0, width: 700, height: 500 };
    enlargeNextAuthWindow();
    await open(popup);
    expect(update).toHaveBeenCalledWith(7, { width: 800, height: 600, left: 0, top: 0 });
  });

  it('still enlarges it when the centered position is refused', async () => {
    update.mockRejectedValueOnce(new Error('Invalid value for bounds.'));
    enlargeNextAuthWindow();
    await open(popup);
    expect(update).toHaveBeenLastCalledWith(7, { width: 1040, height: 800 });
  });

  it('leaves later popups alone once stopped or after the wait', async () => {
    enlargeNextAuthWindow()();
    await open(popup);
    enlargeNextAuthWindow();
    vi.advanceTimersByTime(10_000);
    await open(popup);
    expect(update).not.toHaveBeenCalled();
  });
});
