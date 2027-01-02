/** 6 미만에서 업데이트한 사용자가 아직 디자인을 고르지 않았다는 표시 */
export const DESIGN_CHOICE_KEY = 'designChoicePending';

export function markDesignChoicePending(): void {
  chrome.storage.local.set({ [DESIGN_CHOICE_KEY]: true });
}

export function loadDesignChoicePending(): Promise<boolean> {
  return new Promise((resolve) =>
    chrome.storage.local.get([DESIGN_CHOICE_KEY], (result) => {
      // 읽지 못하면 묻지 않는다
      if (chrome.runtime?.lastError) return resolve(false);
      resolve(result?.[DESIGN_CHOICE_KEY] === true);
    })
  );
}

export function clearDesignChoicePending(): void {
  chrome.storage.local.remove(DESIGN_CHOICE_KEY);
}
