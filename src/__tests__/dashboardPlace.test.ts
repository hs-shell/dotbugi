import { act } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { useDashboardPlace } from '@/hooks/useDashboardPlace';
import type { Design } from '@/lib/designSetting';

import { renderHook, stubChromeStorage } from './renderHook';

type Listener = (message: unknown, sender: unknown) => void;

async function renderPlace(store: Record<string, unknown>, supported: boolean, design: Design = 'new') {
  const { chromeStub, emitChange } = stubChromeStorage(store);
  const listeners = new Set<Listener>();
  const runtime = {
    id: 'own',
    sendMessage: vi.fn(async () => (supported ? { supported: true, open: false } : undefined)),
    onMessage: {
      addListener: (l: Listener) => listeners.add(l),
      removeListener: (l: Listener) => listeners.delete(l),
    },
  };
  vi.stubGlobal('chrome', { ...chromeStub, runtime });
  const { result } = await renderHook(useDashboardPlace, design);
  await act(async () => {});
  const push = (message: unknown, id = 'own') => act(async () => listeners.forEach((l) => l(message, { id })));
  return { result, emitChange, push };
}

describe('useDashboardPlace', () => {
  it('is on the page by default', async () => {
    const { result } = await renderPlace({}, true);
    expect(result.current.place).toBe('page');
  });

  it('is in the side panel when chosen and supported, and follows changes', async () => {
    const { result, emitChange } = await renderPlace({ dashboardPlace: 'side' }, true);
    expect(result.current.place).toBe('side');
    await emitChange({ dashboardPlace: { newValue: 'page' } });
    expect(result.current.place).toBe('page');
  });

  it('stays on the page without browser support or with the classic design', async () => {
    expect((await renderPlace({ dashboardPlace: 'side' }, false)).result.current.place).toBe('page');
    expect((await renderPlace({ dashboardPlace: 'side' }, true, 'classic')).result.current.place).toBe('page');
  });

  it('follows the open state sent by the background only', async () => {
    const { result, push } = await renderPlace({ dashboardPlace: 'side' }, true);
    await push({ action: 'sidePanelState', open: true }, 'other');
    expect(result.current.open).toBe(false);
    await push({ action: 'sidePanelState', open: true });
    expect(result.current.open).toBe(true);
  });
});
