import { useTranslation } from 'react-i18next';

import type { LanguageCode } from '@/i18n';
import { saveDesign } from '@/lib/designSetting';
import { DESIGN_PREVIEWS } from '@/popover/designChoice/designPreviews';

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
  const { t, i18n } = useTranslation('dashboard');
  const previews = DESIGN_PREVIEWS[i18n.language as LanguageCode];
  return (
    <OptionCards
      legend={t('settings.design')}
      note={t('settings.designNote')}
      options={[
        { value: 'classic', label: t('settings.classicDesign'), picture: preview(previews.classic) },
        { value: 'new', label: t('settings.newDesign'), picture: preview(previews.new) },
      ]}
      value="new"
      onChange={saveDesign}
    />
  );
}
