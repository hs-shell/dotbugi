import { Popover } from '@radix-ui/react-popover';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';

import PlayerPopoverContent from '@/popover/player/components/PlayerPopoverContent';
import { makeVod } from './playerStubs';
import { stubChromeStorage } from './renderHook';

const refreshAttendanceLater = vi.hoisted(() => vi.fn());
const control = vi.hoisted(() => ({ onEnd: () => {} }));
vi.mock('@/lib/refreshAttendance', () => ({ refreshAttendanceLater }));
vi.mock('@/popover/player/hooks/useVideoControl', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useVideoControl: (_isPlaying: boolean, onEnd: () => void) => {
    control.onEnd = onEnd;
    return { setIframeRef: () => {}, time: { key: '', current: 0, duration: 0 } };
  },
}));
vi.mock('@/hooks/useDesignSetting', () => ({ useDesignSetting: () => null }));

afterEach(() => vi.unstubAllGlobals());

it('reads the attendance of the lecture that ended, not of the next one', async () => {
  vi.stubGlobal('chrome', stubChromeStorage({}).chromeStub);
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
  const vods = [makeVod(1), makeVod(2)];
  const root = createRoot(document.createElement('div'));
  await act(async () =>
    root.render(
      <Popover open>
        <PlayerPopoverContent
          isPopoverOpen
          isPlaying
          setIsPlaying={() => {}}
          vods={vods}
          setVods={() => {}}
          onProgress={() => {}}
        />
      </Popover>
    )
  );
  await act(async () => control.onEnd());
  expect(refreshAttendanceLater.mock.calls).toEqual([[vods[0]]]);
  await act(async () => root.unmount());
});
