import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface SkippedWarningProps {
  count: number;
  onPlay: () => void;
  onDismiss: () => void;
}

/** 순서를 바꿔 지금 강의보다 앞으로 간 강의는 재생되지 않는다고 알린다 */
export default function SkippedWarning({ count, onPlay, onDismiss }: SkippedWarningProps) {
  const { t } = useTranslation(['player', 'common']);
  return (
    <div role="alert" className="flex shrink-0 items-start bg-[#7b2f31] text-[13px] text-white">
      <div className="min-w-0 flex-1 py-[10px] pl-[16px]">
        <p>{t('skipped.message', { count })}</p>
        <button
          type="button"
          onClick={onPlay}
          className="dotbugi-text-button mt-[4px] cursor-pointer border-0 bg-transparent p-0 py-[4px] text-left font-bold text-white underline underline-offset-[3px]"
        >
          {t('skipped.playNext')}
        </button>
      </div>
      <button
        type="button"
        aria-label={t('common:close')}
        onClick={onDismiss}
        className="flex h-[40px] w-[40px] shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-white"
      >
        <X aria-hidden size={16} strokeWidth={2} />
      </button>
    </div>
  );
}
