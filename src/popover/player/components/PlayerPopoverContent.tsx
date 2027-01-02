import { PopoverContent } from '@radix-ui/react-popover';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useDesignSetting } from '@/hooks/useDesignSetting';
import { isLmsUrl } from '@/lib/lmsUrl';
import { playerSizeStyle } from '@/lib/playerSize';
import { playbackTimes } from '@/lib/playTime';
import { refreshAttendanceLater } from '@/lib/refreshAttendance';
import type { Vod } from '@/types';

import { useFullscreen } from '../hooks/useFullscreen';
import { useNow } from '../hooks/useNow';
import { usePlayerSize } from '../hooks/usePlayerSize';
import { usePlayerSound } from '../hooks/usePlayerSound';
import { usePlaylist } from '../hooks/usePlaylist';
import { useVideoControl } from '../hooks/useVideoControl';
import EmptyPlayer from '../new/EmptyPlayer';
import LectureList from '../new/LectureList';
import LectureRail from '../new/LectureRail';
import ListPane from '../new/ListPane';
import PlayerControls from '../new/PlayerControls';
import ResizeHandles from '../new/ResizeHandles';
import StageMessage from '../new/StageMessage';
import ClassicSidebar from './ClassicSidebar';
import ClassicStageOverlay from './ClassicStageOverlay';
import PlayerIframe from './PlayerIframe';

interface PlayerPopoverContentProps {
  isPopoverOpen: boolean;
  isPlaying: boolean;
  setIsPlaying: Dispatch<SetStateAction<boolean>>;
  vods: Vod[];
  setVods: Dispatch<SetStateAction<Vod[]>>;
  /** 지금 순번과 그 영상의 진행률 (메뉴 버튼 표시용) */
  onProgress: (progress: { index: number; percent: number }) => void;
}

const WIDTH = 'clamp(400px, 85vw, 900px)';
const HEIGHT = 'clamp(400px, 80vh, 700px)';
const EMPTY_WIDTH = 'min(440px, max(360px, var(--radix-popover-content-available-width)))';

export default function PlayerPopoverContent({
  isPopoverOpen,
  isPlaying,
  setIsPlaying,
  vods,
  setVods,
  onProgress,
}: PlayerPopoverContentProps) {
  const { t, i18n } = useTranslation('player');
  const design = useDesignSetting();
  const isNew = design === 'new';
  const playlist = usePlaylist({ vods, setVods, isPlaying, setIsPlaying });
  const { currentVideoIndex, isDone } = playlist;
  const [isListOpen, setIsListOpen] = useState(true);
  const { size, resize, saveSize } = usePlayerSize();
  const sound = usePlayerSound(isPlaying, isNew);
  const { setFrame, isFull, isRefused: isFullRefused, toggle: toggleFull, exit } = useFullscreen();
  const now = useNow();

  // 닫힌 팝오버는 visibility 로 숨으므로 전체화면인 채로 닫히면 검은 화면만 남는다
  useEffect(() => {
    if (isFull && !isPopoverOpen) exit();
  }, [isFull, isPopoverOpen, exit]);

  // 목록 단계에서도 거르지만 iframe 은 페이지 안에 다른 출처를 띄우므로 src 를 넣기 직전에 한 번 더 막는다
  const currentSrc = vods[currentVideoIndex]?.url.replace('view', 'viewer');
  const videoSrc = isLmsUrl(currentSrc) ? currentSrc : '';
  const handleVideoEnd = () => {
    refreshAttendanceLater(vods[currentVideoIndex]);
    playlist.onNextVideo();
  };
  const { setIframeRef, time } = useVideoControl(isPlaying, handleVideoEnd, sound.videoVolume, videoSrc);

  const hasVideoInfo = isPlaying && time.duration > 0;
  const position = hasVideoInfo ? time.current : 0;
  const times = playbackTimes(
    vods.map((vod) => vod.length),
    currentVideoIndex,
    position,
    hasVideoInfo ? time.duration : 0
  );

  // 1% 단위로만 올려 불필요한 렌더를 줄인다
  const percent = times.length > 0 ? Math.min(100, Math.floor((position / times.length) * 100)) : 0;
  useEffect(() => {
    onProgress({ index: currentVideoIndex, percent });
  }, [currentVideoIndex, percent, onProgress]);

  // CJK 는 keep-all 이면 띄어쓰기가 없는 문장이 줄바꿈되지 않아 한국어에만 쓴다
  const newFrame = `dotbugi-new flex w-full flex-col overflow-hidden bg-white text-left text-[14px] leading-[1.4] text-[#26211c] tabular-nums [color-scheme:light] ${
    i18n.language === 'ko' ? '[word-break:keep-all]' : ''
  } ${vods.length > 0 ? 'h-full' : 'max-h-[inherit]'} ${isFull ? '' : 'rounded-[16px] shadow-2xl shadow-zinc-700'}`;
  const classicFrame =
    'bg-white rounded-3xl border-none shadow-2xl shadow-zinc-700 w-full h-full flex flex-col p-6 gap-4';

  return (
    <PopoverContent
      side="right"
      sideOffset={8}
      forceMount
      data-player-popover
      // 닫혀도 재생이 이어지게 항상 마운트한다. display 대신 visibility 로 숨겨야 페이드가 되고 위치도 다시 계산되지 않는다
      className={`p-0 transition-[opacity,visibility] motion-reduce:transition-none border-none bg-transparent ${
        isPopoverOpen
          ? 'opacity-100 visible pointer-events-auto -z-50'
          : 'opacity-0 invisible pointer-events-none z-[1001]'
      }`}
      style={
        !isNew
          ? { width: WIDTH, height: HEIGHT }
          : vods.length > 0
            ? playerSizeStyle(size)
            : { width: EMPTY_WIDTH, maxHeight: 'calc(100vh - 16px)' }
      }
    >
      {/* 설정을 읽기 전에는 어느 디자인도 그리지 않는다 */}
      {design && (
        <div ref={setFrame} className={isNew ? newFrame : classicFrame}>
          {vods.length !== 0 ? (
            <div
              className={
                isNew
                  ? 'flex min-h-0 flex-1 [container-type:inline-size]'
                  : 'flex w-full overflow-hidden flex-1 min-h-0 space-x-4'
              }
            >
              <div className={isNew ? 'flex min-h-0 min-w-0 flex-1 flex-col' : 'w-2/3 shrink-0'}>
                <div
                  className={
                    isNew
                      ? 'flex min-h-0 flex-1 items-center justify-center bg-[#1f1a16] [container-type:size]'
                      : 'h-full w-full'
                  }
                >
                  <PlayerIframe
                    iframeRef={setIframeRef}
                    videoSrc={videoSrc}
                    isPlaying={isPlaying}
                    className={
                      isNew
                        ? 'relative aspect-video w-[min(100cqw,100cqh*16/9)]'
                        : `relative w-full h-full items-center justify-center rounded-xl ${!isPlaying && 'bg-black'}`
                    }
                    iframeClassName={
                      isNew ? 'pointer-events-none absolute inset-0 h-full w-full' : 'rounded-lg pointer-events-none'
                    }
                  >
                    {isNew ? (
                      <StageMessage isPlaying={isPlaying} isDone={isDone} hasVideo={hasVideoInfo} />
                    ) : (
                      <ClassicStageOverlay isPlaying={isPlaying} time={time} />
                    )}
                  </PlayerIframe>
                </div>
                {isNew && (
                  <PlayerControls
                    vod={vods[currentVideoIndex]}
                    now={now}
                    position={position}
                    length={times.length}
                    currentLeft={times.currentLeft}
                    isPlaying={isPlaying}
                    isDone={isDone}
                    onToggle={playlist.togglePlaying}
                    isMuted={sound.isMuted}
                    volume={sound.volume}
                    onMutedChange={sound.changeMuted}
                    onVolumeChange={sound.changeVolume}
                    isFull={isFull}
                    isFullRefused={isFullRefused}
                    onToggleFull={toggleFull}
                  />
                )}
              </div>

              {!isNew ? (
                <ClassicSidebar
                  vods={vods}
                  currentVideoIndex={currentVideoIndex}
                  playbackBaseTime={playlist.playbackBaseTime}
                  isPlaying={isPlaying}
                  isDone={isDone}
                  onSelect={playlist.selectVideo}
                  onToggle={playlist.togglePlaying}
                  onDragEnd={playlist.handleDragEnd}
                />
              ) : (
                <ListPane
                  isOpen={isListOpen}
                  onToggle={() => setIsListOpen(!isListOpen)}
                  list={
                    <LectureList
                      vods={vods}
                      currentVideoIndex={currentVideoIndex}
                      now={now}
                      totalLeft={times.totalLeft}
                      isFinished={isDone && !isPlaying}
                      onSelect={playlist.selectVideo}
                      onDragEnd={playlist.handleDragEnd}
                      skippedCount={playlist.skippedCount}
                      onPlaySkipped={playlist.playSkippedNext}
                      onDismissSkipped={playlist.dismissSkipped}
                    />
                  }
                  rail={
                    <LectureRail vods={vods} currentVideoIndex={currentVideoIndex} onSelect={playlist.selectVideo} />
                  }
                />
              )}
            </div>
          ) : isNew ? (
            <EmptyPlayer />
          ) : (
            <div className="flex flex-col justify-center items-center h-full w-full gap-y-2">
              <div className="w-full flex items-center justify-center text-zinc-800 text-3xl font-medium">
                {t('noVideos')}
              </div>
              <div className="w-full flex items-center justify-center text-zinc-500">{t('refreshPrompt')}</div>
            </div>
          )}
        </div>
      )}
      {isNew && vods.length > 0 && !isFull && <ResizeHandles onResize={resize} onEnd={saveSize} />}
    </PopoverContent>
  );
}
