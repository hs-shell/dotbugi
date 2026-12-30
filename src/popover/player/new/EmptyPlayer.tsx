import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';

import MissingVideoGuide from './MissingVideoGuide';

/** 들을 강의가 없을 때의 창. 있어야 할 영상이 빠졌으면 확인할 것을 펼쳐 본다 */
export default function EmptyPlayer() {
  const { t } = useTranslation('player');
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const guideId = useId();
  return (
    <div
      className={`flex flex-col items-center overflow-y-auto px-[20px] text-center ${isGuideOpen ? 'min-h-0 py-[24px]' : 'h-[260px] justify-center'}`}
    >
      <p className="text-[20px] font-bold">{t('noVideos')}</p>
      <p className="mt-[6px] text-[14px] text-[#625a52]">{t('empty.hint')}</p>
      <button
        type="button"
        aria-expanded={isGuideOpen}
        aria-controls={guideId}
        onClick={() => setIsGuideOpen((prev) => !prev)}
        className="mt-[20px] h-[38px] shrink-0 cursor-pointer border border-solid border-[#26211c] bg-white px-[16px] text-[13px] font-bold text-[#26211c]"
      >
        {t(isGuideOpen ? 'empty.fold' : 'empty.open')}
      </button>
      <div id={guideId} hidden={!isGuideOpen} className="w-full">
        {isGuideOpen && <MissingVideoGuide />}
      </div>
    </div>
  );
}
