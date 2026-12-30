import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';

import mascot from '@/assets/mascot.webp';

import MissingVideoGuide from './MissingVideoGuide';

/** 들을 강의가 없을 때의 창. 있어야 할 영상이 빠졌으면 확인할 것을 펼쳐 본다 */
export default function EmptyPlayer() {
  const { t } = useTranslation(['player', 'dashboard']);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const guideId = useId();
  return (
    <div className="flex min-h-0 flex-col items-center overflow-y-auto px-[20px] pt-[28px] text-center">
      <p className="text-[18px] font-bold">{t('noVideos')}</p>
      <p className="mt-[4px] text-[13px] text-[#625a52]">{t('empty.hint')}</p>
      <button
        type="button"
        aria-expanded={isGuideOpen}
        aria-controls={guideId}
        onClick={() => setIsGuideOpen((prev) => !prev)}
        className="mt-[8px] cursor-pointer border-0 bg-transparent px-[8px] py-[6px] text-[13px] font-bold text-[#26211c] underline underline-offset-[3px]"
      >
        {t(isGuideOpen ? 'empty.fold' : 'empty.open')}
      </button>
      <div id={guideId} hidden={!isGuideOpen} className="w-full pb-[24px]">
        {isGuideOpen && <MissingVideoGuide />}
      </div>
      {/* 대시보드의 '모두 완료' 와 같은 그림. 안내를 펼치면 자리를 내준다 */}
      {!isGuideOpen && (
        <img src={mascot} alt={t('dashboard:list.mascot')} className="mt-[14px] block h-[210px] w-[210px] shrink-0" />
      )}
    </div>
  );
}
