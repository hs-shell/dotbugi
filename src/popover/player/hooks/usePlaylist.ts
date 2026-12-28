import { Dispatch, SetStateAction, useCallback, useState } from 'react';
import type { DragEndEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';

import type { Vod } from '@/types';

export const vodSortId = (vod: Vod) => `${vod.week}-${vod.title}`;

interface PlaylistOptions {
  vods: Vod[];
  setVods: Dispatch<SetStateAction<Vod[]>>;
  isPlaying: boolean;
  setIsPlaying: Dispatch<SetStateAction<boolean>>;
}

/** 재생 목록의 진행 상태: 지금 순번, 기준 시각, 완료 여부, 순서 바꾸기, 다음 영상 */
export function usePlaylist({ vods, setVods, isPlaying, setIsPlaying }: PlaylistOptions) {
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  // 예상 종료 시각의 기준 시각. 렌더 중 현재 시각을 읽지 않도록 재생 시작·영상 전환 시점에 기록한다.
  const [playbackBaseTime, setPlaybackBaseTime] = useState(0);
  const [isDone, setIsDone] = useState(false);

  const onNextVideo = useCallback(() => {
    if (currentVideoIndex + 1 >= vods.length) {
      // 마지막 영상: LMS 수강기록 전송(30초 간격)을 위해 60초 대기 후 종료
      setTimeout(() => {
        setIsPlaying(false);
        setIsDone(true);
      }, 60_000);
      return;
    }

    setCurrentVideoIndex((prev) => (prev + 1) % vods.length);
    setPlaybackBaseTime(Date.now());
  }, [vods, currentVideoIndex, setIsPlaying]);

  const selectVideo: Dispatch<SetStateAction<number>> = (index) => {
    setCurrentVideoIndex(index);
    setPlaybackBaseTime(Date.now());
  };

  const togglePlaying = () => {
    if (!isPlaying) setPlaybackBaseTime(Date.now());
    setIsPlaying((prev) => !prev);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    if (active.id !== over.id) {
      const oldIndex = vods.findIndex((v) => vodSortId(v) === active.id);
      const newIndex = vods.findIndex((v) => vodSortId(v) === over.id);
      setVods((items) => arrayMove(items, oldIndex, newIndex));
      // 재정렬로 지금 순번의 영상이 바뀌면 예상 종료 시각의 기준도 새 영상 시작으로 옮긴다
      const moved = arrayMove(vods, oldIndex, newIndex);
      if (isPlaying && moved[currentVideoIndex] !== vods[currentVideoIndex]) setPlaybackBaseTime(Date.now());
    }
  };

  return {
    currentVideoIndex,
    playbackBaseTime,
    isDone,
    onNextVideo,
    selectVideo,
    togglePlaying,
    handleDragEnd,
  };
}
