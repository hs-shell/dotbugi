import { useTranslation } from 'react-i18next';

import { ListSkeleton } from './Skeleton';

/** 보여 줄 목록이 아직 없거나 불러오지 못했을 때 목록 자리에 띄우는 화면 */
export default function LoadStatus({ isPending }: { isPending: boolean }) {
  const { t } = useTranslation('common');
  if (isPending) return <ListSkeleton />;
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[12px]">
      <p role="alert" className="m-0 text-[15px] font-bold text-[#7b2f31]">
        {t('error.occurred')}
      </p>
      <button
        type="button"
        onClick={() => location.reload()}
        className="dotbugi-text-button h-[36px] cursor-pointer text-[13px] text-[#625a52] underline underline-offset-[3px]"
      >
        {t('error.refreshPage')}
      </button>
    </div>
  );
}
