export const SHOW_UNDATED_KEY = 'showUndatedVods';

/** 열람 기간이 없는 강의를 보일지. 저장값이 없으면 끔 */
export function loadShowUndated(): Promise<boolean> {
  return new Promise((resolve) =>
    chrome.storage.local.get([SHOW_UNDATED_KEY], (result) => {
      // 읽기 실패는 lastError 로만 알린다. 켠 적 없는 화면과 같게 끔으로 끝낸다
      if (chrome.runtime?.lastError) return resolve(false);
      resolve(result?.[SHOW_UNDATED_KEY] === true);
    })
  );
}

export function saveShowUndated(show: boolean): void {
  chrome.storage.local.set({ [SHOW_UNDATED_KEY]: show });
}
