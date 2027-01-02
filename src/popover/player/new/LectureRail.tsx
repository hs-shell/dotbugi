import type { Vod } from '@/types';

import { vodSortId } from '../hooks/usePlaylist';
import RailItem from './RailItem';

interface LectureRailProps {
  vods: Vod[];
  currentVideoIndex: number;
  onSelect: (index: number) => void;
}

/** 접은 목록 */
export default function LectureRail({ vods, currentVideoIndex, onSelect }: LectureRailProps) {
  return (
    <>
      <div className="mt-[52px] min-h-0 flex-1 overflow-y-auto [scrollbar-width:none]">
        {vods.map((vod, idx) => (
          <RailItem
            key={vodSortId(vod)}
            vod={vod}
            isCurrent={idx === currentVideoIndex}
            onSelect={() => onSelect(idx)}
          />
        ))}
      </div>
    </>
  );
}
