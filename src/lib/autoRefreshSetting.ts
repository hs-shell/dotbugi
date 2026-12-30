import { saveDataToStorage } from '@/lib/storage';

export const AUTO_REFRESH_KEY = 'autoRefresh';
export const PAUSED_UNTIL_KEY = 'autoRefreshPausedUntil';
const CANCELLED_AT_KEY = 'refreshCancelledAt';

const OFF_HIDDEN_UNTIL_KEY = 'autoRefreshOffHiddenUntil';

export type AutoRefreshMode = 'on' | 'today' | 'off';

/** 다른 LMS 페이지의 배너에서 요청한 새로고침 — 메인 페이지 대시보드가 읽고 지운다 (탭 단위) */
export const REFRESH_REQUEST_KEY = 'dotbugi_refresh_request';

/** 지금 자동으로 새로고침해도 되는지. 저장값이 없으면 켜짐, 오늘 멈춰 뒀으면 꺼짐 */
export function loadAutoRefresh(): Promise<boolean> {
  // loadDataFromStorage 는 false 를 null 로 바꾸므로 직접 읽는다
  return new Promise((resolve) =>
    chrome.storage.local.get([AUTO_REFRESH_KEY, PAUSED_UNTIL_KEY], (result) => {
      // 읽기 실패는 예외 없이 lastError 로만 알린다. 기본값(켜짐)으로 끝내야 배지 주입·초기 로드가 멈추지 않는다
      if (chrome.runtime?.lastError) return resolve(true);
      resolve(result?.[AUTO_REFRESH_KEY] !== false && !(Number(result?.[PAUSED_UNTIL_KEY]) > Date.now()));
    })
  );
}

const loadTime = (key: string): Promise<number> =>
  new Promise((resolve) =>
    chrome.storage.local.get([key], (result) => resolve(chrome.runtime?.lastError ? 0 : Number(result?.[key] ?? 0)))
  );

/** 오늘만 멈췄으면 다시 시작하는 시각, 아니면 0 */
export const loadPausedUntil = async () => {
  const until = await loadTime(PAUSED_UNTIL_KEY);
  return until > Date.now() ? until : 0;
};

const nextMidnight = () => new Date().setHours(24, 0, 0, 0);

/** "자동 새로고침 꺼짐" 알림을 닫았는지. 닫으면 오늘은 다시 띄우지 않는다 (새 디자인) */
export const loadOffHidden = async () => (await loadTime(OFF_HIDDEN_UNTIL_KEY)) > Date.now();
export const hideOffToday = () => saveDataToStorage(OFF_HIDDEN_UNTIL_KEY, nextMidnight());

/** 오늘만 멈추면 다시 시작하는 시각(다음 자정), 아니면 0 을 돌려준다 */
export function saveAutoRefreshMode(mode: AutoRefreshMode): number {
  const pausedUntil = mode === 'today' ? nextMidnight() : 0;
  saveDataToStorage(PAUSED_UNTIL_KEY, pausedUntil);
  saveDataToStorage(AUTO_REFRESH_KEY, mode !== 'off');
  return pausedUntil;
}

/** 새로고침을 취소한 시각. 취소하자마자 자동으로 다시 시작하지 않게 새로고침한 것처럼 센다 */
export const loadCancelledAt = () => loadTime(CANCELLED_AT_KEY);
export const saveCancelledAt = (time: number) => saveDataToStorage(CANCELLED_AT_KEY, time);
