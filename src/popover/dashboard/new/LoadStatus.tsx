import { useTranslation } from 'react-i18next';

import { Spinner } from '@/components/ui/spinner';

/** 새로고침 중이거나 실패했을 때 목록 자리에 띄우는 화면 */
export default function LoadStatus({ isPending }: { isPending: boolean }) {
  const { t } = useTranslation('common');
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[12px]">
      {isPending ? (
        <div role="status" aria-label={t('refreshing')}>
          <Spinner className="h-[32px] w-[32px]" />
        </div>
      ) : (
        <>
          <p role="alert" className="m-0 text-[15px] font-bold text-[#7b2f31]">
            {t('error.occurred')}
          </p>
          <button
            type="button"
            onClick={() => location.reload()}
            className="h-[36px] cursor-pointer text-[13px] text-[#625a52] underline underline-offset-[3px]"
          >
            {t('error.refreshPage')}
          </button>
        </>
      )}
    </div>
  );
}
