import { act, useState } from 'react';
import { vi } from 'vitest';

import { usePlaylist } from '@/popover/player/hooks/usePlaylist';
import { QUIET_VOLUME, useVideoControl } from '@/popover/player/hooks/useVideoControl';
import type { Vod } from '@/types';

export const LMS = 'https://learn.hansung.ac.kr/mod/vod/viewer.php?id=';

export const makeVod = (id: number, over: Partial<Vod> = {}): Vod => ({
  courseId: `c${id}`,
  courseTitle: `course ${id}`,
  prof: '',
  week: id,
  subject: `week ${id}`,
  title: `vod ${id}`,
  url: `${LMS}${id}`,
  range: null,
  length: '10:00',
  isAttendance: 'X',
  weeklyAttendance: 'X',
  ...over,
});

export function makeVideo() {
  const video = {
    muted: true,
    volume: 0.5,
    paused: true,
    currentTime: 0,
    duration: 100,
    readyState: 4,
    onended: null as null | (() => void),
    play: vi.fn(async () => {
      video.paused = false;
    }),
    pause: vi.fn(() => {
      video.paused = true;
    }),
  };
  return video;
}

/** contentDocument 안의 video 만 흉내 낸 iframe */
export function makeIframe(video: ReturnType<typeof makeVideo>) {
  const iframe = document.createElement('div');
  Object.assign(iframe, { src: `${LMS}1` });
  Object.defineProperty(iframe, 'contentDocument', { value: { querySelector: () => video } });
  return iframe as unknown as HTMLIFrameElement;
}

export const metaPage = (isComplete = 0, beforeProgress = 0) => ({
  text: async () => `var is_complete = ${isComplete}; var before_progress = ${beforeProgress};`,
});

export const loadFrame = (iframe: HTMLIFrameElement) =>
  act(async () => {
    iframe.dispatchEvent(new Event('load'));
  });

export function usePlayer(initial: Vod[]) {
  const [vods, setVods] = useState(initial);
  const [isPlaying, setIsPlaying] = useState(false);
  const playlist = usePlaylist({ vods, setVods, isPlaying, setIsPlaying });
  return { ...playlist, vods, setVods, isPlaying };
}

/** 두 훅을 PlayerPopoverContent 와 같은 방식으로 잇는다 */
export function useWiredPlayer(initial: Vod[]) {
  const player = usePlayer(initial);
  const src = player.vods[player.currentVideoIndex]?.url ?? '';
  const control = useVideoControl(player.isPlaying, player.onNextVideo, QUIET_VOLUME, src);
  return { ...player, ...control };
}
