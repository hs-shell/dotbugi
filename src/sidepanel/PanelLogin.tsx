import { useTranslation } from 'react-i18next';

import mascot from '@/assets/mascot.webp';
import { LMS_ORIGIN } from '@/lib/lmsUrl';

export default function PanelLogin() {
  const { t } = useTranslation('dashboard');
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-[24px] pb-[40px] text-center">
      <img src={mascot} alt={t('list.mascot')} className="block h-[150px] w-[150px]" />
      <p className="m-0 mt-[14px] text-[19px] font-bold">{t('panel.loginTitle')}</p>
      <p className="m-0 mb-[20px] mt-[6px] text-[#625a52]">{t('panel.loginDesc')}</p>
      <a
        href={`${LMS_ORIGIN}/`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-[44px] items-center bg-[#7b2f31] px-[20px] font-bold !text-white"
      >
        {t('panel.openLms')}
      </a>
    </div>
  );
}
