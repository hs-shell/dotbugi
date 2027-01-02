import { useTranslation } from 'react-i18next';

import { useDashboardPlaceSetting } from '@/hooks/useDashboardPlaceSetting';
import { useSidePanelState } from '@/hooks/useSidePanelState';
import { saveDashboardPlace } from '@/lib/dashboardPlace';

import OptionCards from './OptionCards';
import PlacePicture from './PlacePicture';

/** 사이드 패널을 지원하는 브라우저에서만 보인다 */
export default function PlaceRadios() {
  return useSidePanelState()?.supported ? <Options /> : null;
}

function Options() {
  const { t } = useTranslation('dashboard');
  return (
    <OptionCards
      legend={t('settings.place')}
      note={t('settings.placeNote')}
      options={[
        { value: 'page', label: t('settings.placePage'), picture: <PlacePicture side={false} /> },
        { value: 'side', label: t('settings.placeSide'), picture: <PlacePicture side /> },
      ]}
      value={useDashboardPlaceSetting()}
      onChange={saveDashboardPlace}
      className="border-t border-solid border-[#d8d2ca]"
    />
  );
}
