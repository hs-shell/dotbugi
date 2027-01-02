import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { QUIET_VOLUME } from '@/popover/player/hooks/useVideoControl';
import { vodSortId } from '@/popover/player/hooks/usePlaylist';
import { loadFrame, makeVideo, makeVod, metaPage, usePlayer, useWiredPlayer } from './playerStubs';
import { renderHook } from './renderHook';

const LIST = [makeVod(1), makeVod(2), makeVod(3)];
const fetchStub = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();
  fetchStub.mockReset().mockResolvedValue(metaPage());
  vi.stubGlobal('fetch', fetchStub);
});

afterEach(() => {
  vi.useRealTimers();
});

const run = (fn: () => void) => act(async () => fn());
const wait = (ms: number) => act(async () => void vi.advanceTimersByTime(ms));

async function start(index = 0, video: ReturnType<typeof makeVideo> | null = makeVideo()) {
  const page = { video };
  const iframe = document.createElement('div') as unknown as HTMLIFrameElement;
  Object.assign(iframe, { src: LIST[index].url });
  Object.defineProperty(iframe, 'contentDocument', { value: { querySelector: () => page.video } });
  const hook = await renderHook(useWiredPlayer, LIST);
  await run(() => hook.result.current.selectVideo(index));
  await run(() => hook.result.current.togglePlaying());
  await run(() => hook.result.current.setIframeRef(iframe));
  return { ...hook, page, iframe };
}

describe('after a video has ended', () => {
  it('does not replay the last video during the 60 seconds', async () => {
    const { page, iframe } = await start(2);
    await loadFrame(iframe);
    const video = page.video!;
    // 끝난 영상은 paused 가 되고, play() 를 부르면 처음부터 다시 재생된다
    video.currentTime = 100;
    video.paused = true;
    await run(() => video.onended!());
    video.play.mockClear();
    await wait(30_000);
    expect(video.play).not.toHaveBeenCalled();
  });

  it('does not play a completed last video while waiting', async () => {
    fetchStub.mockResolvedValue(metaPage(1));
    const { page, iframe } = await start(2);
    await loadFrame(iframe);
    page.video!.paused = true;
    page.video!.play.mockClear();
    await wait(30_000);
    expect(page.video!.play).not.toHaveBeenCalled();
  });
});

describe('near the end', () => {
  it('lets the video reach its own end instead of cutting it off', async () => {
    const { result, page, iframe } = await start();
    await loadFrame(iframe);
    await wait(2_900);
    page.video!.currentTime = 99.6;
    await wait(100);
    expect(result.current.currentVideoIndex).toBe(0);
  });
});

describe('selecting another video', () => {
  it('ignores the old page that answers late', async () => {
    let answer!: (page: ReturnType<typeof metaPage>) => void;
    fetchStub.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
    const { result, iframe } = await start();
    await loadFrame(iframe);
    await run(() => result.current.selectVideo(1));
    await run(() => answer(metaPage(1)));
    expect(result.current.currentVideoIndex).toBe(1);
  });

  it('ignores the end of the old video before the new page loads', async () => {
    const { result, page, iframe } = await start();
    await loadFrame(iframe);
    const { onended } = page.video!;
    await run(() => result.current.selectVideo(1));
    await run(() => onended!());
    expect(result.current.currentVideoIndex).toBe(1);
  });
});

describe('shown time', () => {
  it('does not show the old position for the next video', async () => {
    const { result, page, iframe } = await start();
    await loadFrame(iframe);
    page.video!.currentTime = 70;
    await wait(500);
    expect(result.current.time.current).toBe(70);
    await run(() => result.current.selectVideo(1));
    await wait(500);
    expect(result.current.time.duration).toBe(0);
  });
});

describe('a video element that appears late', () => {
  it('gets the volume and the saved position', async () => {
    fetchStub.mockResolvedValue(metaPage(0, 40));
    const { page, iframe } = await start(0, null);
    await loadFrame(iframe);
    page.video = makeVideo();
    await wait(6_000);
    expect(page.video.play).toHaveBeenCalled();
    expect(page.video.volume).toBe(QUIET_VOLUME);
    expect(page.video.currentTime).toBe(40);
  });
});

describe('current video identity', () => {
  it('keeps playing the same video when others are moved around it', async () => {
    const { result } = await renderHook(usePlayer, LIST);
    await run(() => result.current.selectVideo(1));
    await run(() => result.current.togglePlaying());
    const ids = { active: { id: vodSortId(LIST[2]) }, over: { id: vodSortId(LIST[0]) } };
    await run(() => result.current.handleDragEnd(ids as Parameters<typeof result.current.handleDragEnd>[0]));
    expect(result.current.vods[result.current.currentVideoIndex].title).toBe('vod 2');
  });

  it('keeps the same video when watched ones leave the list', async () => {
    const { result } = await renderHook(usePlayer, LIST);
    await run(() => result.current.selectVideo(1));
    await run(() => result.current.setVods([LIST[1], LIST[2]]));
    expect(result.current.vods[result.current.currentVideoIndex].title).toBe('vod 2');
  });
});
