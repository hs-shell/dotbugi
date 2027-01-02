import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { vodSortId } from '@/popover/player/hooks/usePlaylist';
import { loadFrame, makeIframe, makeVideo, makeVod, metaPage, usePlayer, useWiredPlayer } from './playerStubs';
import { renderHook } from './renderHook';

const LIST = [makeVod(1), makeVod(2), makeVod(3)];

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(metaPage()));
});

afterEach(() => {
  vi.useRealTimers();
});

const run = (fn: () => void) => act(async () => fn());
const wait = (ms: number) => act(async () => void vi.advanceTimersByTime(ms));

/** 마지막 영상이 끝나 60초 대기에 들어간 상태 */
async function endLastVideo() {
  const hook = await renderHook(usePlayer, LIST);
  await run(() => hook.result.current.selectVideo(2));
  await run(() => hook.result.current.togglePlaying());
  await run(() => hook.result.current.onNextVideo());
  return hook;
}

describe('end timer', () => {
  it('does not stop playback restarted within the 60 seconds', async () => {
    const { result } = await endLastVideo();
    await wait(10_000);
    await run(() => result.current.togglePlaying());
    await run(() => result.current.togglePlaying());
    await wait(60_000);
    expect(result.current.isPlaying).toBe(true);
    expect(result.current.isDone).toBe(false);
  });

  it('is cancelled when another video is selected', async () => {
    const { result } = await endLastVideo();
    await run(() => result.current.selectVideo(0));
    await wait(60_000);
    expect(result.current.isPlaying).toBe(true);
    expect(result.current.isDone).toBe(false);
  });

  it('goes on to a video that was moved behind the last one', async () => {
    const { result } = await endLastVideo();
    const ids = { active: { id: vodSortId(LIST[0]) }, over: { id: vodSortId(LIST[2]) } };
    await run(() => result.current.handleDragEnd(ids as Parameters<typeof result.current.handleDragEnd>[0]));
    await wait(60_000);
    expect(result.current.isPlaying).toBe(true);
    expect(result.current.vods[result.current.currentVideoIndex].title).toBe('vod 1');
  });

  it('is not queued twice or pushed back by another next call', async () => {
    const { result } = await endLastVideo();
    await wait(30_000);
    await run(() => result.current.onNextVideo());
    expect(vi.getTimerCount()).toBe(1);
    await wait(30_000);
    expect(result.current.isPlaying).toBe(false);
  });

  it('is cancelled on unmount', async () => {
    const { unmount } = await endLastVideo();
    await unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('list identity', () => {
  it('moves the dragged video when two courses share week and title', async () => {
    const same = { week: 1, title: 'intro' };
    const list = [makeVod(1, same), makeVod(2), makeVod(3, same)];
    const { result } = await renderHook(usePlayer, list);
    const ids = { active: { id: vodSortId(list[2]) }, over: { id: vodSortId(list[1]) } };
    await run(() => result.current.handleDragEnd(ids as Parameters<typeof result.current.handleDragEnd>[0]));
    expect(result.current.vods.map((v) => v.courseId)).toEqual(['c1', 'c3', 'c2']);
  });
});

describe('shrunken list', () => {
  it('starts from the first video when the position is past the end', async () => {
    const { result } = await renderHook(usePlayer, LIST);
    await run(() => result.current.selectVideo(2));
    await run(() => result.current.setVods([LIST[0]]));
    expect(result.current.currentVideoIndex).toBe(0);
  });
});

describe('done state', () => {
  it('is cleared when playback starts again', async () => {
    const { result } = await endLastVideo();
    await wait(60_000);
    await run(() => result.current.togglePlaying());
    expect(result.current.isDone).toBe(false);
  });

  it('is cleared when another video is selected', async () => {
    const { result } = await endLastVideo();
    await wait(60_000);
    await run(() => result.current.selectVideo(0));
    expect(result.current.isDone).toBe(false);
  });
});

describe('watched lecture leaves the list', () => {
  it('does not call the remaining lectures finished', async () => {
    const { result } = await endLastVideo();
    await wait(60_000);
    expect(result.current.isDone).toBe(true);
    await run(() => result.current.setVods(LIST.slice(0, 2)));
    expect(result.current.isDone).toBe(false);
  });
});

describe('one ending', () => {
  it('moves on once when the fallback and the ended event both see it', async () => {
    const video = makeVideo();
    const iframe = makeIframe(video);
    const { result } = await renderHook(useWiredPlayer, LIST);
    await run(() => result.current.togglePlaying());
    await run(() => result.current.setIframeRef(iframe));
    await loadFrame(iframe);

    video.currentTime = 99.7;
    await wait(6_000);
    expect(result.current.currentVideoIndex).toBe(1);
    // 새 페이지가 뜨기 전에 이전 영상의 ended 와 다음 tick 이 온다
    await run(() => video.onended!());
    await wait(3_000);
    expect(result.current.currentVideoIndex).toBe(1);
  });
});
