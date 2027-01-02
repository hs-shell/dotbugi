import { act } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DEFAULT_PLAYER_SIZE, PLAYER_SIZE_KEY } from '@/lib/playerSize';
import { usePlayerSize } from '@/popover/player/hooks/usePlayerSize';

import { renderHook } from './renderHook';

let stored: Record<string, unknown>;
beforeEach(() => {
  stored = {};
  vi.stubGlobal('chrome', {
    storage: {
      local: {
        get: (_: string[], done: (result: object) => void) => done(stored),
        set: (data: object) => Object.assign(stored, data),
      },
    },
  });
});

describe('usePlayerSize', () => {
  it('starts at the default size, or the saved one', async () => {
    expect((await renderHook(usePlayerSize, undefined)).result.current.size).toEqual(DEFAULT_PLAYER_SIZE);
    stored[PLAYER_SIZE_KEY] = { width: 1000, height: 600 };
    expect((await renderHook(usePlayerSize, undefined)).result.current.size).toEqual({ width: 1000, height: 600 });
  });

  it('changes only the dragged side and saves it at the end', async () => {
    const { result } = await renderHook(usePlayerSize, undefined);
    await act(async () => result.current.resize({ height: 600.4 }));
    expect(result.current.size).toEqual({ width: DEFAULT_PLAYER_SIZE.width, height: 600 });
    expect(stored).toEqual({});
    await act(async () => result.current.saveSize());
    expect(stored[PLAYER_SIZE_KEY]).toEqual({ width: DEFAULT_PLAYER_SIZE.width, height: 600 });
  });

  it('keeps room for the controls and the list', async () => {
    const { result } = await renderHook(usePlayerSize, undefined);
    await act(async () => result.current.resize({ width: 10, height: 10 }));
    expect(result.current.size).toEqual({ width: 600, height: 344 });
  });
});
