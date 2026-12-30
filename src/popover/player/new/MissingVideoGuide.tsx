import { useTranslation } from 'react-i18next';

import { HiddenPicture, ShownCoursePicture, UndatedPicture } from './GuidePictures';

// 목록 필터(과목·마감·상태)는 플레이어에 영향이 없어 넣지 않는다. 순서는 useUnattendedVods 가 거르는 조건과 맞춘다
const STEPS = [
  { key: 'course', Picture: ShownCoursePicture },
  { key: 'hidden', Picture: HiddenPicture },
  { key: 'undated', Picture: UndatedPicture },
];

/** 있어야 할 영상이 없을 때 확인할 것 */
export default function MissingVideoGuide() {
  const { t } = useTranslation('player');
  return (
    <>
      <ol className="m-0 mt-[10px] grid list-none gap-[12px] p-0 text-left">
        {STEPS.map(({ key, Picture }, index) => (
          <li key={key} className="flex items-center gap-[14px]">
            <div className="min-w-0 flex-1">
              <p className="font-bold">
                {index + 1}. {t(`empty.${key}.title`)}
              </p>
              <p className="mt-[3px] text-[12px] text-[#625a52]">{t(`empty.${key}.action`)}</p>
            </div>
            <Picture />
          </li>
        ))}
      </ol>
      <p className="mt-[16px] text-[12px] text-[#625a52]">{t('empty.refresh')}</p>
    </>
  );
}
