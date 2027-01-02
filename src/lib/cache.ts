export const REFRESH_INTERVAL_MS = 60 * 1000;
export const CACHE_TTL_MINUTES = 60; // 1시간
export const CACHE_TTL_MS = CACHE_TTL_MINUTES * REFRESH_INTERVAL_MS;

const CACHE_KEY = 'lastRequestTime';

// LMS 페이지와 확장 페이지가 함께 봐야 하므로 페이지 localStorage 가 아닌 chrome.storage.local 에만 둔다
export function getLastRequestTime(): Promise<number | null> {
  return new Promise((resolve) =>
    chrome.storage.local.get([CACHE_KEY], (result) => {
      const raw = result?.[CACHE_KEY] as string | undefined;
      resolve(raw ? parseInt(raw, 10) : null);
    })
  );
}

export async function setLastRequestTime(time: number): Promise<void> {
  await chrome.storage.local.set({ [CACHE_KEY]: time.toString() });
}

export async function clearLastRequestTime(): Promise<void> {
  await chrome.storage.local.remove(CACHE_KEY);
}

const STALE_MINUTES = import.meta.env.VITE_MOCK ? 1 : 5;

/** 새로고침 버튼에 빨간 점을 띄울 만큼 데이터가 오래됐는지 (값은 마지막 새로고침 뒤 지난 분) */
export const isStaleData = (elapsedMinutes: number) => elapsedMinutes >= STALE_MINUTES;
