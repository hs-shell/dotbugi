import { useTranslation } from 'react-i18next';

/** 처음 불러오다 취소해 보여 줄 목록이 없을 때 */
export default function NotLoaded({ onRefresh }: { onRefresh: () => void }) {
  const { t } = useTranslation('common');
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[12px]">
      <p className="m-0 text-[15px] font-bold">{t('notice.notLoaded')}</p>
      <button
        type="button"
        onClick={onRefresh}
        className="h-[40px] cursor-pointer border border-[#26211c] px-[16px] text-[13px] font-bold"
      >
        {t('refresh')}
      </button>
    </div>
  );
}
