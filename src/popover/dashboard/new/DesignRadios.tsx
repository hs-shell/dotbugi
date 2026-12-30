import { useTranslation } from 'react-i18next';

import classicPreview from '@/assets/design-classic.webp';
import newPreview from '@/assets/design-new.webp';
import { saveDesign } from '@/lib/designSetting';

import OptionCards from './OptionCards';

const preview = (src: string) => (
  <img
    src={src}
    alt=""
    className="mx-auto mt-[5px] block w-[36px] max-w-none rounded-t-[4px] shadow-[0_1px_5px_rgba(38,33,28,0.2)]"
  />
);

/** 새 디자인 설정 화면에만 있으므로 지금 값은 항상 'new' 다. 고르면 바로 화면이 바뀐다 */
export default function DesignRadios() {
  const { t } = useTranslation('dashboard');
  return (
    <OptionCards
      legend={t('settings.design')}
      note={t('settings.designNote')}
      options={[
        { value: 'classic', label: t('settings.classicDesign'), picture: preview(classicPreview) },
        { value: 'new', label: t('settings.newDesign'), picture: preview(newPreview) },
      ]}
      value="new"
      onChange={saveDesign}
    />
  );
}
