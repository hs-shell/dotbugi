import { useTranslation } from 'react-i18next';

import type { RefreshProgress } from '@/hooks/useCourseData';

interface RefreshLineProps {
  progress: RefreshProgress;
  onCancel: () => void;
}

/** 처음 불러오는 동안 스켈레톤 위에 띄우는 진행 상황 */
export default function RefreshLine({ progress, onCancel }: RefreshLineProps) {
  const { t } = useTranslation('common');
  const { done, total, course } = progress;
  const summary = t('notice.coursesDone', { done, total });
  return (
    <div className="shrink-0 border-b border-[#d8d2ca] px-[16px] pb-[12px] pt-[4px]">
      <div className="flex items-center gap-[8px]">
        <span className="shrink-0 bg-[#26211c] px-[6px] py-[3px] text-[11px] font-bold leading-[1.2] text-white">
          {t('notice.tag.refresh')}
        </span>
        <span className="min-w-0 flex-1 truncate font-bold">{t('notice.investigating', { name: course })}</span>
        <button
          type="button"
          onClick={onCancel}
          className="dotbugi-text-button h-[36px] shrink-0 cursor-pointer text-[13px] font-bold underline underline-offset-[3px]"
        >
          {t('cancel')}
        </button>
      </div>
      <div
        role="progressbar"
        aria-label={summary}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        className="mb-[8px] mt-[2px] h-[4px] bg-[#e6e0d8]"
      >
        <div
          className="h-full bg-[#7b2f31] transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: `${(done / total) * 100}%` }}
        />
      </div>
      <p className="m-0 text-[12px] text-[#625a52]">{summary}</p>
    </div>
  );
}
