import { ChevronDown, ChevronUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { TONE_BOX } from './statusStyle';

interface DoneToggleProps {
  count: number;
  open: boolean;
  onClick: () => void;
}

/** 완료 목록을 여닫는 줄. 화면 아래 막대와 시트의 머리글이 같이 쓴다 */
export default function DoneToggle({ count, open, onClick }: DoneToggleProps) {
  const { t } = useTranslation('dashboard');
  const Icon = open ? ChevronDown : ChevronUp;
  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={onClick}
      className={`flex h-[48px] w-full shrink-0 cursor-pointer items-center justify-between border-[#d8d2ca] px-[16px] text-[13px] text-[#625a52] ${open ? 'border-b' : 'border-t'}`}
    >
      <span className="flex items-center gap-[7px]">
        <span
          className={`flex h-[20px] items-center border px-[4px] pt-[1px] text-[12px] font-bold leading-none ${TONE_BOX.done}`}
        >
          {t('done.title')}
        </span>
        <span className="relative top-[0.75px] text-[14px] font-bold text-[#26211c]">{t('done.count', { count })}</span>
      </span>
      <span className="flex items-center gap-[4px]">
        {t(open ? 'done.collapse' : 'done.expand')}
        <Icon aria-hidden size={16} strokeWidth={1.8} />
      </span>
    </button>
  );
}
