import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Equal } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { Vod } from '@/types';

import { vodSortId } from '../hooks/usePlaylist';
import { useScrollToCurrent } from './useScrollToCurrent';

interface LectureRowProps {
  vod: Vod;
  isCurrent: boolean;
  onSelect: () => void;
}

export default function LectureRow({ vod, isCurrent, onSelect }: LectureRowProps) {
  const { t } = useTranslation('player');
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: vodSortId(vod) });
  const itemRef = useScrollToCurrent(isCurrent);

  return (
    <button
      type="button"
      ref={(node) => {
        setNodeRef(node);
        itemRef.current = node;
      }}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes}
      {...listeners}
      aria-current={isCurrent}
      onClick={onSelect}
      className={`grid min-h-[54px] w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto_16px] items-center gap-[10px] border-t border-[#d8d2ca] py-[7px] pl-[16px] pr-[12px] text-left motion-reduce:![transition:none] ${isCurrent ? 'bg-[#efe9e0]' : 'bg-white'} ${isDragging ? 'opacity-50' : ''}`}
    >
      <span className="[overflow-wrap:anywhere]">
        <span className={`block text-[14px] leading-[1.35] ${isCurrent ? 'font-bold' : 'font-medium'}`}>
          {vod.title}
        </span>
        <span className="block text-[12px] text-[#625a52]">{vod.courseTitle}</span>
      </span>
      <span className="text-[13px] text-[#625a52]">{vod.length.trim()}</span>
      <span title={t('dragHint')} className="flex text-[#857c73]">
        <Equal aria-hidden size={16} strokeWidth={1.8} />
      </span>
    </button>
  );
}
