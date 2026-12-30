import { useEffect, useRef, useState, useCallback } from 'react';

import { logger } from '@/lib/logger';

// muted 로 끄면 탭이 '소리 나는 탭'에서 빠져 백그라운드에서 느려지고, 재생과 출석이 여기에 달려 있다.
// 그래서 음소거 모드도 muted 는 false 로 두고 아주 작은 음량으로 재생한다
export const QUIET_VOLUME = 0.01;
export const LISTEN_VOLUME = 1;

/** 플레이어 iframe 안의 video 를 제어한다. 돌려주는 setIframeRef 를 iframe 에 달아야 한다 */
export function useVideoControl(isPlaying: boolean, onNextVideo: () => void, volume: number) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const isPlayingRef = useRef(isPlaying);
  const onNextVideoRef = useRef(onNextVideo);
  const abortRef = useRef<AbortController | null>(null);
  const volumeRef = useRef(volume);
  const hasAdvancedRef = useRef(false);

  const [time, setTime] = useState({ current: 0, duration: 0 });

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

  const controlPlayback = useCallback((video: HTMLVideoElement | null, play: boolean) => {
    if (!video) return;
    if (play) {
      video.muted = false;
      video.volume = volumeRef.current;
      video.play().catch((e) => logger.player.warn('Playback failed:', e));
    } else {
      video.pause();
    }
  }, []);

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

    // 이전 fetch 취소
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    // 메타 fetch
    try {
      const res = await fetch(iframe.src, { credentials: 'include', signal: controller.signal });
      const html = await res.text();

      if (controller.signal.aborted) return;

      const completeMatch = html.match(/var\s+is_complete\s*=\s*(\d+)/);
      const progressMatch = html.match(/var\s+before_progress\s*=\s*(\d+)/);
      const isComplete = completeMatch?.[1] === '1';
      const beforeProgress = progressMatch ? parseInt(progressMatch[1], 10) : 0;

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

      const video = getVideoElement();
      if (!video) {
        logger.player.warn('Video element not found after meta fetch');
        return;
      }

      video.onended = null;
      video.onended = () => {
        logger.player.info('Video ended naturally:', {
          src: iframe.src,
          currentTime: video.currentTime,
          duration: video.duration,
        });
        advance();
      };

      // 이어보기
      if (!isComplete && beforeProgress > 0) {
        const trySeek = () => {
          if (controller.signal.aborted) return;
          if (video.readyState >= 1 && video.duration > 0) {
            const seekTo = Math.min(beforeProgress, video.duration - 1);
            logger.player.info('Resuming from', seekTo, 'duration:', video.duration);
            video.currentTime = seekTo;
          } else {
            setTimeout(trySeek, 500);
          }
        };
        trySeek();
      }

      controlPlayback(video, isPlayingRef.current);
    } catch {
      // fetch 실패 시 일반 재생
      if (controller.signal.aborted) return;
      logger.player.warn('Meta fetch failed, falling back to normal playback');
      const video = getVideoElement();
      if (!video) return;
      video.onended = null;
      video.onended = advance;
      controlPlayback(video, isPlayingRef.current);
    }
  }, [getVideoElement, controlPlayback, advance]);

  // callback ref: iframe mount 시 즉시 load 리스너 등록
  const setIframeRef = useCallback(
    (node: HTMLIFrameElement | null) => {
      if (iframeRef.current) {
        iframeRef.current.removeEventListener('load', handleLoad);
      }
      iframeRef.current = node;
      if (node) {
        node.addEventListener('load', handleLoad);
      }
    },
    [handleLoad]
  );

  // 시간 표시
  useEffect(() => {
    const interval = setInterval(() => {
      const video = getVideoElement();
      if (video) {
        setTime({ current: video.currentTime, duration: video.duration });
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
    const interval = setInterval(() => {
      const video = getVideoElement();
      if (!video || !isPlayingRef.current) return;

      if (video.paused) {
        logger.player.info('Resuming paused video in background tab');
        video.play().catch(() => {});
      }

      if (video.duration > 0 && video.currentTime >= video.duration - 0.5) {
        logger.player.info('Fallback: advancing to next video', {
          currentTime: video.currentTime,
          duration: video.duration,
        });
        advance();
      }
    }, 3_000);
    return () => clearInterval(interval);
  }, [getVideoElement, advance]);

  return { setIframeRef, time };
}
