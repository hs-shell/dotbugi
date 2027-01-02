import { useDashboardPlaceSetting } from '@/hooks/useDashboardPlaceSetting';
import { useSidePanelState } from '@/hooks/useSidePanelState';
import type { DashboardPlace } from '@/lib/dashboardPlace';
import type { Design } from '@/lib/designSetting';

/** 실제로 대시보드를 둘 곳과 패널 열림 여부. 정해지기 전의 place 는 null */
export function useDashboardPlace(design: Design | null): { place: DashboardPlace | null; open: boolean } {
  const setting = useDashboardPlaceSetting();
  const panel = useSidePanelState();

  let place: DashboardPlace | null = null;
  // 이전 디자인과 'page' 는 지원 여부를 기다리지 않는다
  if (design === 'classic' || setting === 'page') place = 'page';
  else if (design && setting && panel) place = panel.supported ? 'side' : 'page';

  return { place: design === null ? null : place, open: panel?.open === true };
}
