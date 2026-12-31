import { useTranslation } from 'react-i18next';

import mascot from '@/assets/mascot.webp';

/** 남은 할 일이 없을 때. 팝오버에서는 캐릭터를 바닥에 붙이고, 세로로 긴 사이드 패널에서는 가운데에 둔다 */
export default function AllDone({ inSidePanel }: { inSidePanel: boolean }) {
  const { t } = useTranslation('dashboard');
  if (inSidePanel)
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-[16px] pb-[80px] pt-[24px] text-center">
        {/* 그림의 아래가 잘려 있어 떠 보이지 않게 선으로 받친다 */}
        <img
          src={mascot}
          alt={t('list.mascot')}
          className="box-content block h-[210px] w-[210px] shrink-0 border-0 border-b border-solid border-[#26211c]"
        />
        <p className="m-0 mt-[20px] text-[19px] font-bold">{t('list.allDone')}</p>
        <p className="m-0 mt-[4px] text-[#625a52]">{t('list.allDoneDesc')}</p>
      </div>
    );
  return (
    <div className="flex flex-1 flex-col items-center justify-end px-[16px] pt-[24px] text-center">
      <p className="m-0 text-[19px] font-bold">{t('list.allDone')}</p>
      <p className="mb-[18px] mt-[4px] text-[#625a52]">{t('list.allDoneDesc')}</p>
      <img src={mascot} alt={t('list.mascot')} className="block h-[210px] w-[210px]" />
    </div>
  );
}
