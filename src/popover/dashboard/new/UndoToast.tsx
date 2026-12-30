import { useTranslation } from 'react-i18next';

export default function UndoToast({ onUndo }: { onUndo: () => void }) {
  const { t } = useTranslation('dashboard');
  return (
    <div
      role="status"
      className="absolute bottom-[58px] left-[12px] right-[12px] z-[3] flex h-[44px] items-center justify-between bg-[#26211c] pl-[14px] pr-[6px] text-[13px] text-white"
    >
      <span>{t('hide.hidden')}</span>
      <button
        type="button"
        onClick={onUndo}
        className="h-[44px] cursor-pointer px-[8px] font-bold text-white underline underline-offset-[3px]"
      >
        {t('hide.undo')}
      </button>
    </div>
  );
}
