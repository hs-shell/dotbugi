import { Dispatch, SetStateAction, useState } from 'react';
import type { DragEndEvent } from '@dnd-kit/core';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { formatDateTime, parseLength } from '@/lib/playTime';
import type { Vod } from '@/types';

import { vodSortId } from '../hooks/usePlaylist';
import SortableItem from './SortableItem';
import VodSortContext from './VodSortContext';

interface ClassicSidebarProps {
  vods: Vod[];
  currentVideoIndex: number;
  playbackBaseTime: number;
  isPlaying: boolean;
  isDone: boolean;
  onSelect: Dispatch<SetStateAction<number>>;
  onToggle: () => void;
  onDragEnd: (event: DragEndEvent) => void;
}

export default function ClassicSidebar({
  vods,
  currentVideoIndex,
  playbackBaseTime,
  isPlaying,
  isDone,
  onSelect,
  onToggle,
  onDragEnd,
}: ClassicSidebarProps) {
  const { t } = useTranslation('player');
  const [isHover, setIsHover] = useState(false);

  const remainingSeconds = vods.slice(currentVideoIndex).reduce((sum, vod) => sum + parseLength(vod.length), 0);

  const autoPlayText =
    isHover && isPlaying
      ? t('stopWatching')
      : isPlaying
        ? t('expectedEnd', { time: formatDateTime(playbackBaseTime + remainingSeconds * 1000) })
        : isDone
          ? t('doneWatching')
          : t('startWatching');

  return (
    <div className="w-1/3 flex flex-col py-4 px-4 min-w-0 bg-zinc-50 rounded-xl">
      <div className="flex items-baseline justify-between mb-4 shrink-0">
        <h3 className="text-4xl font-bold text-black">{t('lectureList')}</h3>
        <span className="text-lg text-zinc-400 font-medium">
          {currentVideoIndex + 1} / {vods.length}
        </span>
      </div>
      <div className="overflow-y-auto flex-1 pr-2 scrollbar-hide">
        <style>{`
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
          .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
        `}</style>

        <VodSortContext vods={vods} onDragEnd={onDragEnd}>
          <div className="grid grid-cols-1 gap-3">
            {vods.map((vod, idx) => (
              <SortableItem
                key={vodSortId(vod)}
                vod={vod}
                idx={idx}
                currentVideoIndex={currentVideoIndex}
                setCurrentVideoIndex={onSelect}
              />
            ))}
          </div>
        </VodSortContext>
      </div>

      <div className="pt-4">
        <Button
          variant={`default`}
          className={`w-full h-16 text-2xl font-semibold flex items-center justify-center transition-all duration-300 rounded-xl shrink-0 ${
            isPlaying && 'hover:bg-red-700'
          }`}
          onClick={onToggle}
          onMouseEnter={() => setIsHover(true)}
          onMouseLeave={() => setIsHover(false)}
        >
          {autoPlayText}
        </Button>
      </div>
    </div>
  );
}
