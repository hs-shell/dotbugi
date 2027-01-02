import { act } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { useDesignSetting } from '@/hooks/useDesignSetting';

import { renderHook, stubChromeStorage } from './renderHook';

// chrome 스텁은 훅을 내리는 afterEach(renderHook) 뒤에도 남아야 해서 테스트마다 덮어쓰기만 한다
async function renderDesign(store: Record<string, unknown>) {
  const { chromeStub, emitChange } = stubChromeStorage(store);
  vi.stubGlobal('chrome', chromeStub);
  const { result } = await renderHook(useDesignSetting, undefined);
  await act(async () => {});
  return { result, emitChange };
}

describe('useDesignSetting', () => {
  it('defaults to the new design when nothing is stored', async () => {
    const { result } = await renderDesign({});
    expect(result.current).toBe('new');
  });

  it('reads the stored value and follows storage changes', async () => {
    const { result, emitChange } = await renderDesign({ design: 'classic' });
    expect(result.current).toBe('classic');
    await emitChange({ design: { newValue: 'new' } });
    expect(result.current).toBe('new');
  });

  it('is null while the setting is loading', async () => {
    const { chromeStub } = stubChromeStorage({});
    chromeStub.storage.local.get = vi.fn();
    vi.stubGlobal('chrome', chromeStub);
    const { result } = await renderHook(useDesignSetting, undefined);
    expect(result.current).toBeNull();
  });
});
