export const DESIGN_KEY = 'design';

export type Design = 'new' | 'classic';

/** 저장값이 'classic' 이 아니면 새 디자인 */
export const toDesign = (value: unknown): Design => (value === 'classic' ? 'classic' : 'new');

export function loadDesign(): Promise<Design> {
  return new Promise((resolve) =>
    chrome.storage.local.get([DESIGN_KEY], (result) => {
      // 읽기 실패는 lastError 로만 알린다. 화면이 비지 않게 기본값으로 끝낸다
      if (chrome.runtime?.lastError) return resolve('new');
      resolve(toDesign(result?.[DESIGN_KEY]));
    })
  );
}

export function saveDesign(design: Design): void {
  chrome.storage.local.set({ [DESIGN_KEY]: design });
}
