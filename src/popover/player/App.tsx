import { useState, useEffect } from 'react';
import PlayerPopoverTrigger from './components/PlayerPopoverTrigger';
import PlayerPopoverContent from './components/PlayerPopoverContent';
import { Popover } from '@/components/ui/popover';
import { useUnattendedVods } from './hooks/useUnattendedVods';
import { useDesignSetting } from '@/hooks/useDesignSetting';

export default function PlayerApp() {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const { vods, setVods, isLoaded, loadUnattendedVods } = useUnattendedVods(isPlaying);
  const design = useDesignSetting();
  // 재생 상태는 팝오버 안에서 만들어지므로 메뉴 버튼에 필요한 값만 받아 온다
  const [progress, setProgress] = useState({ index: 0, percent: 0 });

  // 팝오버를 열 때 목록이 비어 있으면 스토리지에서 불러온다 (최초 열기가 곧 첫 로드).
  const handleTriggerClick = () => {
    if (!isPopoverOpen && !isPlaying && vods.length === 0) loadUnattendedVods();
    setIsPopoverOpen((prev) => !prev);
  };

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isPlaying) {
        e.preventDefault();
        return '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isPlaying]);

  return (
    <Popover open={isPopoverOpen}>
      <PlayerPopoverTrigger
        onClick={handleTriggerClick}
        isPlaying={isPlaying}
        // 목록을 읽기 전에 그리면 '들을 강의 없음' 모양이 잠깐 비친다
        design={isLoaded ? design : null}
        count={vods.length}
        index={progress.index}
        percent={progress.percent}
      />
      <PlayerPopoverContent
        isPopoverOpen={isPopoverOpen}
        isPlaying={isPlaying}
        setIsPlaying={setIsPlaying}
        vods={vods}
        setVods={setVods}
        onProgress={setProgress}
      />
    </Popover>
  );
}
