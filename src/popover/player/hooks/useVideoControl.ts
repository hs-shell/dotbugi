import { useEffect, useRef, useState, useCallback } from 'react';

import { logger } from '@/lib/logger';

// muted 로 끄면 탭이 '소리 나는 탭'에서 빠져 백그라운드에서 느려지고, 재생과 출석이 여기에 달려 있다.
// 그래서 음소거는 탭에 걸고(usePlayerSound), 탭을 끌 수 없을 때만 아주 작은 음량으로 재생한다
export const QUIET_VOLUME = 0.01;
export const LISTEN_VOLUME = 1;

const VIDEO_WAIT_MS = 500;
const NO_TIME = { key: '', current: 0, duration: 0 };

/**
 * 플레이어 iframe 안의 video 를 제어한다. 돌려주는 setIframeRef 를 iframe 에 달아야 한다.
 * videoSrc 는 iframe 에 넣은 주소로, 영상이 바뀐 것을 알아채는 데 쓴다
 */
export function useVideoControl(isPlaying: boolean, onNextVideo: () => void, volume: number, videoSrc: string) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const isPlayingRef = useRef(isPlaying);
  const onNextVideoRef = useRef(onNextVideo);
  const abortRef = useRef<AbortController | null>(null);
  const volumeRef = useRef(volume);
  // 새 페이지가 뜨기 전에는 이전 영상이 남아 있으므로 load 될 때까지 넘기지도 이어 재생하지도 않는다
  const hasAdvancedRef = useRef(true);
  const videoSrcRef = useRef(videoSrc);
  const loadedSrcRef = useRef('');

  const [time, setTime] = useState(NO_TIME);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
    onNextVideoRef.current = onNextVideo;
  }, [isPlaying, onNextVideo]);

  // ended 와 fallback 이 같은 끝을 함께 보거나 새 페이지가 뜨기 전에 다시 볼 수 있어, load 마다 한 번만 넘긴다
  const advance = useCallback(() => {
    if (hasAdvancedRef.current) return;
    hasAdvancedRef.current = true;
    onNextVideoRef.current();
  }, []);

  const getVideoElement = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe) return null;
    try {
      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      return (doc?.querySelector('video') as HTMLVideoElement | null) ?? null;
    } catch {
      return null;
    }
  }, []);

  const applySound = useCallback((video: HTMLVideoElement) => {
    video.muted = false;
    video.volume = volumeRef.current;
  }, []);

  const controlPlayback = useCallback(
    (video: HTMLVideoElement | null, play: boolean) => {
      if (!video) return;
      if (play) {
        applySound(video);
        video.play().catch((e) => logger.player.warn('Playback failed:', e));
      } else {
        video.pause();
      }
    },
    [applySound]
  );

  // 이전 영상의 늦은 응답과 ended 가 새로 고른 영상을 건너뛰게 하면 안 된다
  const leavePage = useCallback(() => {
    abortRef.current?.abort();
    hasAdvancedRef.current = true;
  }, []);

  useEffect(() => {
    if (videoSrcRef.current === videoSrc) return;
    videoSrcRef.current = videoSrc;
    leavePage();
  }, [videoSrc, leavePage]);

  // 소리 모드 전환은 음량만 바꾼다. 재생 상태는 건드리지 않는다
  useEffect(() => {
    volumeRef.current = volume;
    const video = getVideoElement();
    if (video) video.volume = volume;
  }, [volume, getVideoElement]);

  // iframe load 시: 메타 fetch → 스킵 or 이어보기 or 재생
  const handleLoad = useCallback(async () => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    hasAdvancedRef.current = false;
    loadedSrcRef.current = videoSrcRef.current;

    // 이전 fetch 취소
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    // 메타 fetch. 실패하면 처음부터 일반 재생
    let isComplete = false;
    let beforeProgress = 0;
    try {
      const res = await fetch(iframe.src, { credentials: 'include', signal: controller.signal });
      const html = await res.text();
      isComplete = html.match(/var\s+is_complete\s*=\s*(\d+)/)?.[1] === '1';
      beforeProgress = parseInt(html.match(/var\s+before_progress\s*=\s*(\d+)/)?.[1] ?? '0', 10);
    } catch {
      if (!controller.signal.aborted) logger.player.warn('Meta fetch failed, falling back to normal playback');
    }
    if (controller.signal.aborted) return;

    logger.player.info('handleLoad meta:', {
      src: iframe.src,
      isComplete,
      beforeProgress,
      isPlaying: isPlayingRef.current,
    });

    // is_complete면 스킵
    if (isComplete && isPlayingRef.current) {
      logger.player.info('Skipping completed video:', iframe.src);
      advance();
      return;
    }

    // LMS 플레이어가 video 를 늦게 만들 수 있다
    let video = getVideoElement();
    if (!video) logger.player.warn('Video element not found after meta fetch');
    while (!video) {
      await new Promise((resolve) => setTimeout(resolve, VIDEO_WAIT_MS));
      if (controller.signal.aborted) return;
      video = getVideoElement();
    }
    const found = video;

    found.onended = () => {
      logger.player.info('Video ended naturally:', {
        src: iframe.src,
        currentTime: found.currentTime,
        duration: found.duration,
      });
      advance();
    };

    // 이어보기
    if (!isComplete && beforeProgress > 0) {
      const trySeek = () => {
        if (controller.signal.aborted) return;
        if (found.readyState >= 1 && found.duration > 0) {
          const seekTo = Math.min(beforeProgress, found.duration - 1);
          logger.player.info('Resuming from', seekTo, 'duration:', found.duration);
          found.currentTime = seekTo;
        } else {
          setTimeout(trySeek, 500);
        }
      };
      trySeek();
    }

    controlPlayback(found, isPlayingRef.current);
  }, [getVideoElement, controlPlayback, advance]);

  // callback ref: iframe mount 시 즉시 load 리스너 등록
  const setIframeRef = useCallback(
    (node: HTMLIFrameElement | null) => {
      if (iframeRef.current) {
        iframeRef.current.removeEventListener('load', handleLoad);
        leavePage();
      }
      iframeRef.current = node;
      if (node) {
        node.addEventListener('load', handleLoad);
      }
    },
    [handleLoad, leavePage]
  );

  // 시간 표시
  useEffect(() => {
    const interval = setInterval(() => {
      const video = getVideoElement();
      if (video) {
        setTime({ key: loadedSrcRef.current, current: video.currentTime, duration: video.duration });
      }
    }, 500);
    return () => clearInterval(interval);
  }, [getVideoElement]);

  useEffect(() => {
    controlPlayback(getVideoElement(), isPlaying);
  }, [isPlaying, controlPlayback, getVideoElement]);

  // cleanup abort on unmount
  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  // 백그라운드 탭 fallback
  useEffect(() => {
    let lastTime = -1;
    const interval = setInterval(() => {
      const video = getVideoElement();
      // 끝난 영상은 paused 라서 play() 를 부르면 처음부터 다시 재생된다
      if (!video || !isPlayingRef.current || hasAdvancedRef.current) return;

      // LMS 플레이어가 저장해 둔 음량으로 되돌리기도 한다
      applySound(video);

      // 끝나기 직전에 넘기면 LMS 가 끝난 것을 모르므로, 끝에서 멈춰 있을 때만 넘긴다
      const isStuckAtEnd =
        video.duration > 0 && video.currentTime >= video.duration - 0.5 && video.currentTime === lastTime;
      lastTime = video.currentTime;
      if (video.ended || isStuckAtEnd) {
        logger.player.info('Fallback: advancing to next video', {
          currentTime: video.currentTime,
          duration: video.duration,
        });
        advance();
        return;
      }

      if (video.paused) {
        logger.player.info('Resuming paused video in background tab');
        video.play().catch(() => {});
      }
    }, 3_000);
    return () => clearInterval(interval);
  }, [getVideoElement, advance, applySound]);

  // 새 페이지가 뜰 때까지 이전 영상의 위치를 보이지 않는다
  return { setIframeRef, time: time.key === videoSrc ? time : NO_TIME };
}
