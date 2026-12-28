import { useTranslation } from 'react-i18next';

export default function EmptyPlayer() {
  const { t } = useTranslation('player');
  return (
    <div className="flex h-[400px] flex-col items-center justify-center gap-[6px] px-[16px] text-center">
      <p className="text-[18px] font-bold">{t('noVideos')}</p>
      <p className="text-[13px] text-[#625a52]">{t('refreshPrompt')}</p>
    </div>
  );
}
