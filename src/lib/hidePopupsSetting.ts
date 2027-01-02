export const HIDE_POPUPS_KEY = 'hideLmsPopups';

/** 팝업에 휴강·시험 공지가 있을 수 있어 직접 켠 사용자만 숨긴다 */
export const toHidePopups = (value: unknown): boolean => value === true;

export function saveHidePopups(hide: boolean): void {
  chrome.storage.local.set({ [HIDE_POPUPS_KEY]: hide });
}
