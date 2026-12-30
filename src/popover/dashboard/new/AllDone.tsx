import { useTranslation } from 'react-i18next';

import mascot from '@/assets/mascot.webp';

export default function AllDone() {
  const { t } = useTranslation('dashboard');
  return (
    <div className="flex flex-1 flex-col items-center justify-end px-[16px] pt-[24px] text-center">
      <p className="m-0 text-[19px] font-bold">{t('list.allDone')}</p>
      <p className="mb-[18px] mt-[4px] text-[#625a52]">{t('list.allDoneDesc')}</p>
      <img src={mascot} alt={t('list.mascot')} className="block h-[210px] w-[210px]" />
    </div>
  );
}
