import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { stubChromeStorage } from './renderHook';

async function run(store: Record<string, unknown>) {
  vi.resetModules();
  const { chromeStub, emitChange } = stubChromeStorage(store);
  vi.stubGlobal('chrome', chromeStub);
  await import('@/hidePopups');
  return emitChange;
}

const display = (id: string) => getComputedStyle(document.getElementById(id)!).display;

describe('hiding LMS popups', () => {
  beforeEach(() => {
    document.body.innerHTML = '<div class="modal notice_popup" id="popup"></div><div class="modal" id="other"></div>';
  });
  afterEach(() => {
    document.documentElement.querySelectorAll('style').forEach((style) => style.remove());
    vi.unstubAllGlobals();
  });

  it('leaves popups alone by default', async () => {
    await run({});
    expect(display('popup')).toBe('block');
  });

  it('hides notice popups only', async () => {
    await run({ hideLmsPopups: true });
    expect(display('popup')).toBe('none');
    expect(display('other')).toBe('block');
  });

  it('follows the setting without a reload', async () => {
    const emitChange = await run({});
    await emitChange({ hideLmsPopups: { newValue: true } });
    expect(display('popup')).toBe('none');
    await emitChange({ hideLmsPopups: { newValue: false } });
    expect(display('popup')).toBe('block');
  });
});
