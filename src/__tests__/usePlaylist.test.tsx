import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { vodSortId } from '@/popover/player/hooks/usePlaylist';
import type { Vod } from '@/types';
import { makeVod, usePlayer } from './playerStubs';
import { renderHook } from './renderHook';

const START = new Date(2026, 2, 15, 12, 0).getTime();
const LIST = [makeVod(1), makeVod(2), makeVod(3)];

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(START);
});

afterEach(() => {
  vi.useRealTimers();
});

const render = async (vods: Vod[] = LIST) => (await renderHook(usePlayer, vods)).result;
const run = (fn: () => void) => act(async () => fn());
const wait = (ms: number) => act(async () => void vi.advanceTimersByTime(ms));
const drag = (from: Vod, to: Vod) =>
  ({ active: { id: vodSortId(from) }, over: { id: vodSortId(to) } }) as Parameters<
    ReturnType<typeof usePlayer>['handleDragEnd']
  >[0];
const titles = (vods: Vod[]) => vods.map((v) => v.title);

describe('usePlaylist', () => {
  it('moves to the next video and updates the base time', async () => {
    const result = await render();
    await run(() => result.current.togglePlaying());
    expect(result.current.playbackBaseTime).toBe(START);

    await wait(5_000);
    await run(() => result.current.onNextVideo());
    expect(result.current.currentVideoIndex).toBe(1);
    expect(result.current.playbackBaseTime).toBe(START + 5_000);
    expect(result.current.isPlaying).toBe(true);
  });

  it('waits 60 seconds after the last video before stopping and becoming done', async () => {
    const result = await render();
    await run(() => result.current.selectVideo(2));
    await run(() => result.current.togglePlaying());
    await run(() => result.current.onNextVideo());

    await wait(59_900);
    expect(result.current.isPlaying).toBe(true);
    expect(result.current.isDone).toBe(false);

    await wait(100);
    expect(result.current.isPlaying).toBe(false);
    expect(result.current.isDone).toBe(true);
    expect(result.current.currentVideoIndex).toBe(2);
  });

  it('selects a video and updates the base time', async () => {
    const result = await render();
    await wait(2_000);
    await run(() => result.current.selectVideo(1));
    expect(result.current.currentVideoIndex).toBe(1);
    expect(result.current.playbackBaseTime).toBe(START + 2_000);
  });

  it('starts and stops, setting the base time only on start', async () => {
    const result = await render();
    await run(() => result.current.togglePlaying());
    expect(result.current.isPlaying).toBe(true);

    await wait(3_000);
    await run(() => result.current.togglePlaying());
    expect(result.current.isPlaying).toBe(false);
    expect(result.current.playbackBaseTime).toBe(START);
  });

  it('keeps the list position on reorder', async () => {
    const result = await render();
    await run(() => result.current.selectVideo(1));
    await run(() => result.current.handleDragEnd(drag(LIST[2], LIST[0])));
    expect(titles(result.current.vods)).toEqual(['vod 3', 'vod 1', 'vod 2']);
    expect(result.current.currentVideoIndex).toBe(1);
  });

  it('moves the base time on reorder only when the current video changes while playing', async () => {
    const result = await render();
    await wait(1_000);
    await run(() => result.current.handleDragEnd(drag(LIST[1], LIST[0])));
    expect(result.current.playbackBaseTime).toBe(0);

    await run(() => result.current.togglePlaying());
    await wait(1_000);
    // 지금 순번(0) 뒤에서만 바뀐다
    await run(() => result.current.handleDragEnd(drag(LIST[2], LIST[0])));
    expect(result.current.playbackBaseTime).toBe(START + 1_000);

    await wait(1_000);
    await run(() => result.current.handleDragEnd(drag(LIST[2], LIST[1])));
    expect(result.current.playbackBaseTime).toBe(START + 3_000);
  });
});
