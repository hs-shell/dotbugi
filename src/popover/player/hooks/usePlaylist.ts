import { Dispatch, SetStateAction, useEffect, useRef, useState } from 'react';
import type { DragEndEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';

import { makeVodKey } from '@/lib/generateKey';
import type { Vod } from '@/types';

export const vodSortId = (vod: Vod) => makeVodKey(vod.courseId, vod.url);

interface PlaylistOptions {
  vods: Vod[];
  setVods: Dispatch<SetStateAction<Vod[]>>;
  isPlaying: boolean;
  setIsPlaying: Dispatch<SetStateAction<boolean>>;
}

/** 재생 목록의 진행 상태: 지금 순번, 기준 시각, 완료 여부, 순서 바꾸기, 다음 영상 */
export function usePlaylist({ vods, setVods, isPlaying, setIsPlaying }: PlaylistOptions) {
  // 순번으로 기억하면 순서를 바꾸거나 본 영상이 목록에서 빠질 때 다른 영상으로 바뀐다
  const [selectedKey, setSelectedKey] = useState<string>();
  // 고른 영상이 목록에서 빠지면 처음부터
  const currentVideoIndex = Math.max(
    0,
    vods.findIndex((vod) => vodSortId(vod) === selectedKey)
  );
  const currentKey = vods[currentVideoIndex] && vodSortId(vods[currentVideoIndex]);
  const endTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  // 예상 종료 시각의 기준 시각. 렌더 중 현재 시각을 읽지 않도록 재생 시작·영상 전환 시점에 기록한다.
  const [playbackBaseTime, setPlaybackBaseTime] = useState(0);
  const [isDone, setIsDone] = useState(false);
  // 순서를 바꾸다 지금 영상보다 앞으로 간 영상. 재생은 뒤로만 가므로 그대로 두면 재생되지 않는다
  const [passedKeys, setPassedKeys] = useState<string[]>([]);
  const [finishedKeys, setFinishedKeys] = useState<string[]>([]);
  const skipped = vods.slice(0, currentVideoIndex).filter((vod) => {
    const key = vodSortId(vod);
    return passedKeys.includes(key) && !finishedKeys.includes(key);
  });

  // 멈추거나 영상이 바뀐 뒤에 이전 영상의 종료 대기가 재생을 끄면 안 된다
  useEffect(
    () => () => {
      clearTimeout(endTimerRef.current);
      endTimerRef.current = undefined;
    },
    [currentKey, isPlaying]
  );

  const next = vods[currentVideoIndex + 1];
  const goNext = () => {
    setSelectedKey(vodSortId(next));
    setPlaybackBaseTime(Date.now());
  };

  const finish = () => {
    // 기다리는 동안 순서가 바뀌어 뒤에 영상이 생겼으면 이어서 재생
    if (next) return goNext();
    setIsPlaying(false);
    setIsDone(true);
  };
  const finishRef = useRef(finish);
  useEffect(() => {
    finishRef.current = finish;
  });

  const onNextVideo = () => {
    setFinishedKeys((prev) => [...prev, currentKey]);
    if (next) return goNext();
    // 마지막 영상: LMS 수강기록 전송(30초 간격)을 위해 60초 대기 후 종료
    endTimerRef.current ??= setTimeout(() => finishRef.current(), 60_000);
  };

  const selectVideo = (index: number) => {
    if (index !== currentVideoIndex) setIsDone(false);
    setSelectedKey(vodSortId(vods[index]));
    setPlaybackBaseTime(Date.now());
  };

  const togglePlaying = () => {
    if (!isPlaying) {
      setPlaybackBaseTime(Date.now());
      setIsDone(false);
      setSelectedKey(currentKey);
    }
    setIsPlaying((prev) => !prev);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    if (active.id !== over.id) {
      const oldIndex = vods.findIndex((v) => vodSortId(v) === active.id);
      const newIndex = vods.findIndex((v) => vodSortId(v) === over.id);
      setVods((items) => arrayMove(items, oldIndex, newIndex));

      // 아직 고른 영상이 없으면 맨 위부터 재생하므로 지나칠 것이 없다
      if (!selectedKey) return;
      const moved = arrayMove(vods, oldIndex, newIndex).map(vodSortId);
      const upcoming = vods.slice(currentVideoIndex + 1).map(vodSortId);
      const passed = moved.slice(0, moved.indexOf(currentKey)).filter((key) => upcoming.includes(key));
      setPassedKeys((prev) => [...prev, ...passed]);
    }
  };

  const playSkippedNext = () => {
    const rest = vods.filter((vod) => !skipped.includes(vod));
    const at = rest.findIndex((vod) => vodSortId(vod) === currentKey) + 1;
    setVods([...rest.slice(0, at), ...skipped, ...rest.slice(at)]);
  };

  return {
    currentVideoIndex,
    playbackBaseTime,
    // 다 본 영상이 목록에서 빠지면 남은 영상을 다 본 것으로 보이지 않게 한다
    isDone: isDone && currentKey === selectedKey,
    onNextVideo,
    selectVideo,
    togglePlaying,
    handleDragEnd,
    skippedCount: skipped.length,
    playSkippedNext,
    dismissSkipped: () => setPassedKeys([]),
  };
}
