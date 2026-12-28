import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { useDashboardPlaceSetting } from '@/hooks/useDashboardPlaceSetting';
import { useSidePanelState } from '@/hooks/useSidePanelState';
import { saveDashboardPlace, type DashboardPlace } from '@/lib/dashboardPlace';

const OPTIONS: { value: DashboardPlace; label: string; description: string }[] = [
  { value: 'page', label: 'placePage', description: 'placePageDesc' },
  { value: 'side', label: 'placeSide', description: 'placeSideDesc' },
];

/** 사이드 패널을 지원하는 브라우저에서만 보인다 */
export default function PlaceRadios() {
  return useSidePanelState()?.supported ? <Options /> : null;
}

function Options() {
  const { t } = useTranslation('dashboard');
  const name = useId();
  const place = useDashboardPlaceSetting();

  return (
    <fieldset className="m-0 border-0 border-t border-solid border-[#d8d2ca] px-[16px] pb-[14px] pt-[12px]">
      <legend className="float-left w-full p-0 text-[13px] font-bold text-[#625a52]">{t('settings.place')}</legend>
      <div className="clear-both pt-[4px]">
        {OPTIONS.map((option) => (
          <label
            key={option.value}
            className="grid cursor-pointer grid-cols-[20px_minmax(0,1fr)] items-start gap-[10px] py-[7px]"
          >
            <input
              type="radio"
              name={name}
              checked={option.value === place}
              onChange={() => saveDashboardPlace(option.value)}
              className="m-0 mt-[1px] h-[18px] w-[18px] accent-[#7b2f31]"
            />
            <span>
              <span className="block font-bold">{t(`settings.${option.label}`)}</span>
              <span className="block text-[12px] text-[#625a52]">{t(`settings.${option.description}`)}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
