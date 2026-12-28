import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const TAG =
  'flex h-[21px] min-w-[50px] shrink-0 items-center justify-center border border-solid border-[#26211c] px-[5px] pt-[1px] text-[12px] font-bold leading-none text-[#26211c] tabular-nums';

interface ProgressTagProps {
  percent: number;
  label: string;
  /** 주면 누를 수 있는 태그가 되고, 올리거나 포커스하면 X 로 바뀐다 */
  onCancel?: () => void;
}

/** 다운로드 진행률만큼 왼쪽부터 채우는 태그 */
export default function ProgressTag({ percent, label, onCancel }: ProgressTagProps) {
  const { t } = useTranslation('common');
  const style = { background: `linear-gradient(to right, #dccfb9 ${percent}%, #ffffff ${percent}%)` };

  if (!onCancel) {
    return (
      <span className={TAG} style={style}>
        {label}
      </span>
    );
  }
  return (
    <button
      type="button"
      aria-label={t('vodDownload.cancel')}
      onClick={onCancel}
      style={style}
      className={`${TAG} group relative m-0 cursor-pointer`}
    >
      {/* 글자를 지우지 않고 숨겨야 태그 크기가 그대로다 */}
      <span className="group-hover:invisible group-focus-visible:invisible">{label}</span>
      <X
        aria-hidden
        size={13}
        className="invisible absolute inset-0 m-auto group-hover:visible group-focus-visible:visible"
      />
    </button>
  );
}
