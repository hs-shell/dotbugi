export const REFRESH_INTERVAL_MS = 60 * 1000;
export const CACHE_TTL_MINUTES = 60; // 1시간
export const CACHE_TTL_MS = CACHE_TTL_MINUTES * REFRESH_INTERVAL_MS;

const CACHE_KEY = 'lastRequestTime';

export function getLastRequestTime(): number | null {
  const raw = localStorage.getItem(CACHE_KEY);
  return raw ? parseInt(raw, 10) : null;
}

export function setLastRequestTime(time: number): void {
  localStorage.setItem(CACHE_KEY, time.toString());
}

export function clearLastRequestTime(): void {
  localStorage.removeItem(CACHE_KEY);
}

const STALE_MINUTES = import.meta.env.VITE_MOCK ? 1 : 5;

/** 새로고침 버튼에 빨간 점을 띄울 만큼 데이터가 오래됐는지 (값은 마지막 새로고침 뒤 지난 분) */
export const isStaleData = (elapsedMinutes: number) => elapsedMinutes >= STALE_MINUTES;
