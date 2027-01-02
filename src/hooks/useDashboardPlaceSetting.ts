import { useEffect, useState } from 'react';

import { DASHBOARD_PLACE_KEY, loadDashboardPlace, toPlace, type DashboardPlace } from '@/lib/dashboardPlace';

/** 저장된 대시보드 위치. 읽기 전에는 null */
export function useDashboardPlaceSetting(): DashboardPlace | null {
  const [place, setPlace] = useState<DashboardPlace | null>(null);

  useEffect(() => {
    let changed = false;
    const listener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (!changes[DASHBOARD_PLACE_KEY]) return;
      changed = true;
      setPlace(toPlace(changes[DASHBOARD_PLACE_KEY].newValue));
    };
    chrome.storage.onChanged.addListener(listener);
    // 읽는 사이에 바뀐 값을 예전 값으로 덮지 않는다
    loadDashboardPlace().then((loaded) => {
      if (!changed) setPlace(loaded);
    });
    return () => chrome.storage.onChanged.removeListener(listener);
  }, []);

  return place;
}
