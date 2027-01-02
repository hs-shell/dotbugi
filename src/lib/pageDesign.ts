import i18n from '@/i18n';
import { DESIGN_KEY, loadDesign, toDesign, type Design } from '@/lib/designSetting';

// React 밖에서 LMS 페이지에 넣은 요소가 함께 쓰는 디자인 값.
// 읽기 전에는 그리지 않아야 하므로, 그리는 쪽은 startPageDesign 을 기다리거나 isPageDesignLoading 을 확인한다
let design: Design = 'classic';
let loading = false;
const repaints = new Set<() => void>();

export const isNewDesign = () => design === 'new';
export const isPageDesignLoading = () => loading;

/** 설정이 바뀌면 다시 부른다 */
export function onPageDesignChange(repaint: () => void) {
  repaints.add(repaint);
}

function apply(next: Design) {
  // 읽는 중에 건너뛴 요소가 있어, 처음에는 값이 같아도 다시 그린다
  if (next === design && !loading) return;
  design = next;
  loading = false;
  repaints.forEach((repaint) => repaint());
}

/** content script 시작 때 한 번 부른다. 다른 탭·대시보드에서 바꾼 값도 storage.onChanged 로 들어온다 */
export function startPageDesign(): Promise<void> {
  let changed = false;
  loading = true;
  chrome.storage.onChanged.addListener((changes) => {
    if (!changes[DESIGN_KEY]) return;
    changed = true;
    apply(toDesign(changes[DESIGN_KEY].newValue));
  });
  // 이전 디자인은 지금까지처럼 언어가 바뀌어도 다시 그리지 않는다
  i18n.on('languageChanged', () => {
    if (design === 'new') repaints.forEach((repaint) => repaint());
  });
  return loadDesign().then((loaded) => {
    if (!changed) apply(loaded);
  });
}
