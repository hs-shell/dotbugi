import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LISTEN_VOLUME, QUIET_VOLUME, useVideoControl } from '@/popover/player/hooks/useVideoControl';
import { loadFrame, makeIframe, makeVideo, makeVod, metaPage, useWiredPlayer } from './playerStubs';
import { renderHook } from './renderHook';

const fetchStub = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();
  fetchStub.mockReset();
  fetchStub.mockResolvedValue(metaPage());
  vi.stubGlobal('fetch', fetchStub);
});

afterEach(() => {
  vi.useRealTimers();
});

const wait = (ms: number) => act(async () => void vi.advanceTimersByTime(ms));
const run = (fn: () => void) => act(async () => fn());

interface Props {
  isPlaying: boolean;
  volume: number;
}

async function mount(initial: Partial<Props> = {}) {
  const onNext = vi.fn();
  const video = makeVideo();
  const iframe = makeIframe(video);
  const props = { isPlaying: true, volume: QUIET_VOLUME, ...initial };
  const hook = await renderHook((p: Props) => useVideoControl(p.isPlaying, onNext, p.volume, 'src'), props);
  await run(() => hook.result.current.setIframeRef(iframe));
  return { ...hook, onNext, video, iframe };
}

describe('useVideoControl on load', () => {
  it('resumes from before_progress', async () => {
    fetchStub.mockResolvedValue(metaPage(0, 40));
    const { video, iframe, onNext } = await mount();
    await loadFrame(iframe);
    expect(video.currentTime).toBe(40);
    expect(video.play).toHaveBeenCalled();
    expect(onNext).not.toHaveBeenCalled();
  });

  it('caps the resume position at duration - 1', async () => {
    fetchStub.mockResolvedValue(metaPage(0, 500));
    const { video, iframe } = await mount();
    await loadFrame(iframe);
    expect(video.currentTime).toBe(99);
  });

  it('does not resume a completed video', async () => {
    fetchStub.mockResolvedValue(metaPage(1, 40));
    const { video, iframe } = await mount({ isPlaying: false });
    await loadFrame(iframe);
    expect(video.currentTime).toBe(0);
  });

  it('skips a completed video', async () => {
    fetchStub.mockResolvedValue(metaPage(1));
    const { video, iframe, onNext } = await mount();
    video.play.mockClear();
    await loadFrame(iframe);
    expect(onNext).toHaveBeenCalledTimes(1);
    expect(video.play).not.toHaveBeenCalled();
  });

  it('plays normally when the meta fetch fails', async () => {
    fetchStub.mockRejectedValue(new Error('offline'));
    const { video, iframe, onNext } = await mount();
    await loadFrame(iframe);
    expect(video.play).toHaveBeenCalled();
    await run(() => video.onended!());
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('does nothing for an aborted fetch', async () => {
    let resolveFirst!: (page: ReturnType<typeof metaPage>) => void;
    let rejectSecond!: (error: Error) => void;
    fetchStub
      .mockReturnValueOnce(new Promise((resolve) => (resolveFirst = resolve)))
      .mockReturnValueOnce(new Promise((_, reject) => (rejectSecond = reject)));
    fetchStub.mockReturnValue(new Promise(() => {}));
    const { video, iframe, onNext } = await mount();
    await loadFrame(iframe);
    await loadFrame(iframe);
    video.play.mockClear();

    // 취소된 요청은 성공해도 실패해도 아무것도 하지 않는다
    await run(() => resolveFirst(metaPage(1)));
    await loadFrame(iframe);
    await run(() => rejectSecond(new Error('aborted')));

    expect(onNext).not.toHaveBeenCalled();
    expect(video.play).not.toHaveBeenCalled();
    expect(video.onended).toBeNull();
  });
});

describe('useVideoControl sound', () => {
  it('keeps muted false with the quiet or listen volume', async () => {
    const { video, iframe, rerender } = await mount();
    await loadFrame(iframe);
    expect(video.muted).toBe(false);
    expect(video.volume).toBe(QUIET_VOLUME);

    await rerender({ isPlaying: true, volume: LISTEN_VOLUME });
    expect(video.muted).toBe(false);
    expect(video.volume).toBe(LISTEN_VOLUME);
  });

  it('does not call play or pause when the volume changes', async () => {
    const { video, iframe, rerender } = await mount();
    await loadFrame(iframe);
    video.play.mockClear();
    video.pause.mockClear();

    await rerender({ isPlaying: true, volume: LISTEN_VOLUME });
    await rerender({ isPlaying: true, volume: QUIET_VOLUME });
    expect(video.play).not.toHaveBeenCalled();
    expect(video.pause).not.toHaveBeenCalled();
  });
});

describe('useVideoControl background fallback', () => {
  it('resumes a paused video', async () => {
    const { video, iframe } = await mount();
    await loadFrame(iframe);
    video.paused = true;
    video.play.mockClear();
    await wait(3_000);
    expect(video.play).toHaveBeenCalledTimes(1);
  });

  it('does nothing while stopped', async () => {
    const { video, onNext } = await mount({ isPlaying: false });
    video.currentTime = 100;
    await wait(9_000);
    expect(video.play).not.toHaveBeenCalled();
    expect(onNext).not.toHaveBeenCalled();
  });

  it('moves on when stuck at the end', async () => {
    const { video, iframe, onNext } = await mount();
    await loadFrame(iframe);
    video.currentTime = 99.4;
    await wait(3_000);
    expect(onNext).not.toHaveBeenCalled();
    video.currentTime = 99.5;
    await wait(3_000);
    expect(onNext).not.toHaveBeenCalled();
    await wait(3_000);
    expect(onNext).toHaveBeenCalledTimes(1);
  });
});

describe('wired player', () => {
  const LIST = [makeVod(1), makeVod(2), makeVod(3)];

  async function start() {
    const video = makeVideo();
    const iframe = makeIframe(video);
    const { result } = await renderHook(useWiredPlayer, LIST);
    await run(() => result.current.togglePlaying());
    await run(() => result.current.setIframeRef(iframe));
    return { result, video, iframe };
  }

  it('skips several completed videos in a row', async () => {
    fetchStub.mockResolvedValue(metaPage(1));
    const { result, iframe } = await start();
    await loadFrame(iframe);
    await loadFrame(iframe);
    expect(result.current.currentVideoIndex).toBe(2);
    await loadFrame(iframe);
    await wait(60_000);
    expect(result.current.isPlaying).toBe(false);
    expect(result.current.isDone).toBe(true);
  });

  it('finishes the last video again after it is restarted', async () => {
    const { result, video, iframe } = await start();
    await run(() => result.current.selectVideo(2));
    await loadFrame(iframe);
    await run(() => video.onended!());
    await wait(60_000);
    expect(result.current.isPlaying).toBe(false);

    await run(() => result.current.togglePlaying());
    await loadFrame(iframe);
    await run(() => video.onended!());
    await wait(59_900);
    expect(result.current.isPlaying).toBe(true);
    await wait(100);
    expect(result.current.isPlaying).toBe(false);
    expect(result.current.isDone).toBe(true);
  });
});
