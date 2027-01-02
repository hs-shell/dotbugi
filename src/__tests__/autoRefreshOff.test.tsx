import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { DashboardData } from '@/hooks/useDashboard';
import i18n from '@/i18n';
import AutoRefreshOff from '@/popover/dashboard/new/AutoRefreshOff';

import { stubChromeStorage } from './renderHook';

vi.unmock('@/i18n');

let root: Root;
let host: HTMLElement;
let store: Record<string, unknown>;

const show = (over: Partial<DashboardData> = {}) =>
  act(async () => {
    const data = { autoRefreshMode: 'off', isPending: false, notifications: [], refreshTime: null, ...over };
    root.render(<AutoRefreshOff data={data as unknown as DashboardData} />);
  });

beforeEach(async () => {
  store = {};
  vi.stubGlobal('chrome', stubChromeStorage(store).chromeStub);
  await i18n.changeLanguage('ko');
  host = document.createElement('div');
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
});

describe('auto refresh off message on the main page', () => {
  it('says when the list was last read, with the date when it was not today', async () => {
    await show();
    expect(host.textContent).toContain('자동 새로고침 꺼짐아직 불러오지 않았습니다새로고침');
    await show({ refreshTime: Date.now() });
    expect(host.textContent).toMatch(/꺼짐마지막 (?!\d+\/)/);
    await show({ refreshTime: new Date(2026, 9, 27, 15, 4).getTime() });
    expect(host.textContent).toContain('마지막 10/27 ');
  });

  it('gives way to other notices and is absent unless auto refresh is off', async () => {
    await show({ isPending: true });
    expect(host.textContent).toBe('');
    await show({ notifications: [{ id: '1', type: 'success', messageKey: 'refreshSuccess' }] });
    expect(host.textContent).toBe('');
    for (const autoRefreshMode of ['on', 'today'] as const) {
      await show({ autoRefreshMode });
      expect(host.textContent).toBe('');
    }
  });

  it('stays closed until tomorrow', async () => {
    await show();
    await act(async () => host.querySelector<HTMLElement>('[aria-label="닫기"]')!.click());
    expect(host.textContent).toBe('');
    await act(async () => root.unmount());
    root = createRoot(host);
    await show();
    expect(host.textContent).toBe('');

    store.autoRefreshOffHiddenUntil = Date.now() - 1;
    await act(async () => root.unmount());
    root = createRoot(host);
    await show();
    expect(host.textContent).toContain('자동 새로고침 꺼짐');
  });
});
