import type { Vod } from '@/types';

import { useScrollToCurrent } from './useScrollToCurrent';

const TILE_LENGTH = 3;

interface RailItemProps {
  vod: Vod;
  isCurrent: boolean;
  onSelect: () => void;
}

export default function RailItem({ vod, isCurrent, onSelect }: RailItemProps) {
  const ref = useScrollToCurrent(isCurrent);
  return (
    <button
      type="button"
      ref={ref}
      title={vod.title}
      aria-label={vod.title}
      aria-current={isCurrent}
      onClick={onSelect}
      className="flex h-[50px] w-full cursor-pointer items-center justify-center"
    >
      <span
        className={`flex h-[40px] w-[40px] items-center justify-center overflow-hidden border pt-px text-[13px] font-bold leading-none ${isCurrent ? 'border-[#26211c] bg-[#26211c] text-white' : 'border-[#a89f94] bg-white text-[#26211c]'}`}
      >
        {vod.title.split(/[\s/]/)[0].slice(0, TILE_LENGTH)}
      </span>
    </button>
  );
}
