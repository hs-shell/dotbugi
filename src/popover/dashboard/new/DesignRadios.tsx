import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { saveDesign, type Design } from '@/lib/designSetting';

const OPTIONS: { value: Design; label: string; description: string }[] = [
  { value: 'new', label: 'newDesign', description: 'newDesignDesc' },
  { value: 'classic', label: 'classicDesign', description: 'classicDesignDesc' },
];

/** 새 디자인 설정 화면에만 있으므로 지금 값은 항상 'new' 다. 고르면 바로 화면이 바뀐다 */
export default function DesignRadios() {
  const { t } = useTranslation('dashboard');
  const name = useId();
  return (
    <fieldset className="m-0 border-0 px-[16px] pb-[14px] pt-[12px]">
      <legend className="float-left w-full p-0 text-[13px] font-bold text-[#625a52]">{t('settings.design')}</legend>
      <div className="clear-both pt-[4px]">
        {OPTIONS.map((option) => (
          <label
            key={option.value}
            className="grid cursor-pointer grid-cols-[20px_minmax(0,1fr)] items-start gap-[10px] py-[7px]"
          >
            <input
              type="radio"
              name={name}
              checked={option.value === 'new'}
              onChange={() => saveDesign(option.value)}
              className="m-0 mt-[1px] h-[18px] w-[18px] accent-[#7b2f31]"
            />
            <span>
              <span className="block font-bold">{t(`settings.${option.label}`)}</span>
              <span className="block text-[12px] text-[#625a52]">{t(`settings.${option.description}`)}</span>
            </span>
          </label>
        ))}
      </div>
      <p className="mb-0 mt-[6px] text-[12px] text-[#625a52]">{t('settings.designNote')}</p>
    </fieldset>
  );
}
