import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { usePlayerSound } from '@/popover/player/hooks/usePlayerSound';
import { LISTEN_VOLUME, QUIET_VOLUME } from '@/popover/player/hooks/useVideoControl';
import { renderHook } from './renderHook';

let tabMuted = false;
let canMute = true;
const calls: { muted: boolean; force: boolean }[] = [];

beforeEach(() => {
  vi.useFakeTimers();
  tabMuted = false;
  canMute = true;
  calls.length = 0;
  vi.stubGlobal('chrome', {
    runtime: {
      sendMessage: async (m: { action: string; muted: boolean; force: boolean }) => {
        if (m.action === 'getTabMuted') return tabMuted;
        calls.push({ muted: m.muted, force: m.force });
        if (canMute) tabMuted = m.muted;
        return canMute;
      },
    },
  });
});

afterEach(() => {
  vi.useRealTimers();
});

const run = (fn: () => void) => act(async () => fn());
type Props = { isPlaying: boolean; canListen: boolean };
const mount = (props: Partial<Props> = {}) =>
  renderHook((p: Props) => usePlayerSound(p.isPlaying, p.canListen), { isPlaying: true, canListen: true, ...props });

describe('usePlayerSound', () => {
  it('mutes the tab and then plays at full volume', async () => {
    const { result } = await mount();
    expect(tabMuted).toBe(true);
    expect(result.current.videoVolume).toBe(LISTEN_VOLUME);
  });

  it('stays almost silent when the tab cannot be muted', async () => {
    canMute = false;
    const { result } = await mount();
    expect(result.current.videoVolume).toBe(QUIET_VOLUME);
  });

  it('starts almost silent again after a stop', async () => {
    const { result, rerender } = await mount();
    await rerender({ isPlaying: false, canListen: true });
    expect(tabMuted).toBe(false);
    expect(result.current.videoVolume).toBe(QUIET_VOLUME);
  });

  it('unmutes at the chosen volume and remembers it', async () => {
    const { result } = await mount();
    await run(() => result.current.changeVolume(0.4));
    expect(result.current).toMatchObject({ isMuted: false, videoVolume: 0.4 });
    expect(tabMuted).toBe(false);
    expect(calls).toContainEqual({ muted: false, force: true });

    await run(() => result.current.changeVolume(0));
    expect(result.current.isMuted).toBe(true);
    expect(tabMuted).toBe(true);
    await run(() => result.current.changeMuted(false));
    expect(result.current.videoVolume).toBe(0.4);
  });

  it('follows an unmute from the tab menu', async () => {
    const { result } = await mount();
    tabMuted = false;
    await act(async () => void (await vi.advanceTimersByTimeAsync(3_000)));
    expect(result.current.isMuted).toBe(false);
  });

  it('releases the tab when the page is left', async () => {
    await mount();
    await run(() => void window.dispatchEvent(new Event('pagehide')));
    expect(tabMuted).toBe(false);
  });

  it('mutes the tab again when the page comes back from the back/forward cache', async () => {
    const { result } = await mount();
    await run(() => void window.dispatchEvent(new Event('pagehide')));
    expect(result.current.videoVolume).toBe(QUIET_VOLUME);

    // 되살아난 직후에는 음소거를 다시 걸기 전에 확인 타이머가 먼저 돌 수 있다
    await act(async () => void (await vi.advanceTimersByTimeAsync(3_000)));
    expect(result.current.isMuted).toBe(true);

    await run(() => void window.dispatchEvent(new Event('pageshow')));
    expect(tabMuted).toBe(true);
    expect(result.current).toMatchObject({ isMuted: true, videoVolume: LISTEN_VOLUME });
  });

  it('keeps the sound on when the page comes back unmuted', async () => {
    const { result } = await mount();
    await run(() => result.current.changeVolume(0.4));
    await run(() => void window.dispatchEvent(new Event('pagehide')));
    await run(() => void window.dispatchEvent(new Event('pageshow')));
    expect(tabMuted).toBe(false);
    expect(result.current).toMatchObject({ isMuted: false, videoVolume: 0.4 });
  });

  it('is always muted in the classic design', async () => {
    const { result, rerender } = await mount();
    await run(() => result.current.changeMuted(false));
    expect(tabMuted).toBe(false);
    await rerender({ isPlaying: true, canListen: false });
    expect(tabMuted).toBe(true);
    expect(result.current.videoVolume).toBe(LISTEN_VOLUME);
  });
});
