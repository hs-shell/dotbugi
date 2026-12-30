import type { DragEndEvent } from '@dnd-kit/core';
import { useTranslation } from 'react-i18next';

import { formatTimeOfDay, toHoursMinutes } from '@/lib/playTime';
import type { Vod } from '@/types';

import VodSortContext from '../components/VodSortContext';
import { vodSortId } from '../hooks/usePlaylist';
import LectureRow from './LectureRow';
import ListToggle from './ListToggle';
import SkippedWarning from './SkippedWarning';

interface LectureListProps {
  vods: Vod[];
  currentVideoIndex: number;
  now: number;
  totalLeft: number;
  isFinished: boolean;
  onSelect: (index: number) => void;
  onDragEnd: (event: DragEndEvent) => void;
  onFold: () => void;
  skippedCount: number;
  onPlaySkipped: () => void;
  onDismissSkipped: () => void;
}

export default function LectureList(props: LectureListProps) {
  const { t } = useTranslation('player');
  const { hours, minutes } = toHoursMinutes(props.totalLeft);
  const left = t(hours > 0 ? 'hoursMinutes' : 'minutesOnly', { hours, minutes });

  return (
    // 목록이 길어도 창 높이를 늘리지 않게 내용은 absolute 로 채운다
    <aside className="relative w-[clamp(170px,34%,300px)] shrink-0 border-l border-[#d8d2ca]">
      <div className="absolute inset-0 flex flex-col">
        <div className="flex shrink-0 items-center gap-[8px] py-[6px] pl-[16px] pr-[6px]">
          <h2 className="m-0 text-[16px] font-bold">{t('lectureList')}</h2>
          <span className="text-[13px] text-[#625a52]">
            {props.currentVideoIndex + 1} / {props.vods.length}
          </span>
          <span className="ml-auto flex">
            <ListToggle open onClick={props.onFold} />
          </span>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <VodSortContext vods={props.vods} onDragEnd={props.onDragEnd}>
            {props.vods.map((vod, idx) => (
              <LectureRow
                key={vodSortId(vod)}
                vod={vod}
                isCurrent={idx === props.currentVideoIndex}
                onSelect={() => props.onSelect(idx)}
              />
            ))}
          </VodSortContext>
        </div>
        {props.skippedCount > 0 && (
          <SkippedWarning count={props.skippedCount} onPlay={props.onPlaySkipped} onDismiss={props.onDismissSkipped} />
        )}
        <p className="flex shrink-0 flex-wrap justify-between gap-x-[8px] border-t border-[#d8d2ca] px-[16px] py-[14px] text-[14px] text-[#625a52]">
          {props.isFinished ? (
            <span className="font-bold text-[#1f5c36]">{t('doneWatching')}</span>
          ) : (
            props.totalLeft > 0 && (
              <>
                <span className="font-bold text-[#26211c]">{t('totalLeft', { left })}</span>
                <span>{t('endAt', { time: formatTimeOfDay(props.now + props.totalLeft * 1000) })}</span>
              </>
            )
          )}
        </p>
      </div>
    </aside>
  );
}
