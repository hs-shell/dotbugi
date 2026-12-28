import { useTranslation } from 'react-i18next';

import type { Vod } from '@/types';

import { vodSortId } from '../hooks/usePlaylist';
import ListToggle from './ListToggle';
import RailItem from './RailItem';

interface LectureRailProps {
  vods: Vod[];
  currentVideoIndex: number;
  onSelect: (index: number) => void;
  onUnfold: () => void;
}

/** 접은 목록 */
export default function LectureRail({ vods, currentVideoIndex, onSelect, onUnfold }: LectureRailProps) {
  const { t } = useTranslation('player');
  return (
    <aside aria-label={t('lectureList')} className="relative w-[60px] shrink-0 border-l border-[#d8d2ca]">
      <div className="absolute inset-0 flex flex-col">
        <div className="flex h-[56px] shrink-0 items-center justify-center">
          <ListToggle open={false} onClick={onUnfold} />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:none]">
          {vods.map((vod, idx) => (
            <RailItem
              key={vodSortId(vod)}
              vod={vod}
              isCurrent={idx === currentVideoIndex}
              onSelect={() => onSelect(idx)}
            />
          ))}
        </div>
      </div>
    </aside>
  );
}
