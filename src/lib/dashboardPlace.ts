export const DASHBOARD_PLACE_KEY = 'dashboardPlace';

export type DashboardPlace = 'page' | 'side';

/** 저장값이 'side' 가 아니면 LMS 화면 위 */
export const toPlace = (value: unknown): DashboardPlace => (value === 'side' ? 'side' : 'page');

export function loadDashboardPlace(): Promise<DashboardPlace> {
  return new Promise((resolve) =>
    chrome.storage.local.get([DASHBOARD_PLACE_KEY], (result) => {
      // 읽기 실패는 lastError 로만 알린다. 버튼이 사라지지 않게 기본값으로 끝낸다
      if (chrome.runtime?.lastError) return resolve('page');
      resolve(toPlace(result?.[DASHBOARD_PLACE_KEY]));
    })
  );
}

export function saveDashboardPlace(place: DashboardPlace): void {
  chrome.storage.local.set({ [DASHBOARD_PLACE_KEY]: place });
}
