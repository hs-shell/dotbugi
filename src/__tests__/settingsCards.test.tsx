import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import i18n from '@/i18n';
import DesignRadios from '@/popover/dashboard/new/DesignRadios';
import PlaceRadios from '@/popover/dashboard/new/PlaceRadios';

import { stubChromeStorage } from './renderHook';

vi.unmock('@/i18n');

let root: Root;
let host: HTMLElement;

async function render(store: Record<string, unknown>, supported = true) {
  const { chromeStub } = stubChromeStorage(store);
  const set = vi.spyOn(chromeStub.storage.local, 'set');
  const runtime = {
    id: 'own',
    sendMessage: vi.fn(async () => (supported ? { supported: true, open: false } : undefined)),
    onMessage: { addListener: vi.fn(), removeListener: vi.fn() },
  };
  vi.stubGlobal('chrome', { ...chromeStub, runtime });
  await act(async () =>
    root.render(
      <>
        <DesignRadios />
        <PlaceRadios />
      </>
    )
  );
  return set;
}

const card = (name: string) =>
  [...host.querySelectorAll('label')].find((label) => label.textContent === name)?.querySelector('input');

describe('design and location cards', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('ko');
    host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  });

  it('checks the current design and location', async () => {
    await render({ dashboardPlace: 'side' });
    expect([...host.querySelectorAll('label')].map((label) => label.textContent)).toEqual([
      '이전 디자인',
      '새 디자인',
      'LMS 화면 위',
      '사이드 패널',
    ]);
    expect(card('새 디자인')!.checked).toBe(true);
    expect(card('사이드 패널')!.checked).toBe(true);
    expect(card('LMS 화면 위')!.checked).toBe(false);
  });

  it('saves the card that is clicked', async () => {
    const set = await render({});
    await act(async () => card('사이드 패널')!.click());
    expect(set.mock.lastCall?.[0]).toEqual({ dashboardPlace: 'side' });
    await act(async () => card('이전 디자인')!.click());
    expect(set.mock.lastCall?.[0]).toEqual({ design: 'classic' });
  });

  it('leaves out the location where the side panel is not supported', async () => {
    await render({}, false);
    expect(host.textContent).not.toContain('대시보드 위치');
    expect(card('새 디자인')).toBeTruthy();
  });
});
