import { useTranslation } from 'react-i18next';

interface UndatedLineProps {
  count: number;
  show: boolean;
  onToggle: () => void;
}

/** 목록 맨 아래에서 기한 없는 강의를 보이고 가리는 줄 */
export default function UndatedLine({ count, show, onToggle }: UndatedLineProps) {
  const { t } = useTranslation('dashboard');
  return (
    <button
      type="button"
      aria-pressed={show}
      onClick={onToggle}
      className="mt-[8px] flex h-[44px] w-full shrink-0 cursor-pointer items-center justify-between gap-[8px] px-[16px] text-left text-[13px] text-[#625a52]"
    >
      <span>{t('undated.count', { count })}</span>
      <span className="shrink-0 font-bold text-[#26211c] underline underline-offset-[3px]">
        {t(show ? 'undated.hide' : 'undated.show')}
      </span>
    </button>
  );
}
