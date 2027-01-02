import { useTranslation } from 'react-i18next';

import type { VodDownloadState } from '@/hooks/useVodDownload';

/** 다운로드하는 동안 떠서 전체 진행률만큼 차는 막대 */
export default function DownloadToast({ percent, batch, cancel }: VodDownloadState) {
  const { t } = useTranslation('dashboard');
  // 여러 개면 전체에서 얼마나 받았는지로 채운다
  const filled = batch ? ((batch.index - 1) * 100 + percent) / batch.total : percent;
  return (
    <div
      style={{ background: `linear-gradient(to right, #6b5a44 ${filled}%, #26211c ${filled}%)` }}
      className="flex h-[44px] items-center justify-between pl-[14px] pr-[6px] text-[13px] text-white"
    >
      <span>
        {t('download.running')} {batch ? `${batch.index}/${batch.total}` : `${percent}%`}
      </span>
      <button
        type="button"
        aria-label={t('common:vodDownload.cancel')}
        onClick={cancel}
        className="dotbugi-text-button h-[44px] cursor-pointer border-0 bg-transparent px-[8px] font-bold text-white underline underline-offset-[3px]"
      >
        {t('download.cancel')}
      </button>
    </div>
  );
}
