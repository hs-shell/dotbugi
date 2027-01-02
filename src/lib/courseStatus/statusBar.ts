import i18n from '@/i18n';
import { isNewDesign, onPageDesignChange } from '@/lib/pageDesign';

import { createNewStatusBar } from './newStatusBar';

const STATUS_BAR_ID = 'dotbugi-status-bar';
const STATUS_BAR_HEIGHT = 36;

const t = (key: string) => i18n.t(key, { ns: 'common' });

const STATUS_BAR_STYLES: Record<string, { bg: string; text: string }> = {
  loading: { bg: '#eff6ff', text: '#1d4ed8' },
  success: { bg: '#f0fdf4', text: '#166534' },
  error: { bg: '#fef2f2', text: '#991b1b' },
};

export type StatusBarState = 'loading' | 'success' | 'error';

let hideTimer: ReturnType<typeof setTimeout> | undefined;
let shown: { state: StatusBarState; onRetry?: () => void; notice?: string } | null = null;
const NOTICE_DURATION_MS = 4000;

// 디자인이 바뀌면 구조가 달라 지우고 다시 만든다
onPageDesignChange(() => {
  if (!shown) return;
  const { state, onRetry, notice } = shown;
  hideStatusBar();
  document.getElementById(STATUS_BAR_ID)?.remove();
  showStatusBar(state, onRetry, notice);
});

/** 새 디자인: 상단에 뜨는 배너. 실패는 다시 시도를 누를 때까지 남는다 */
function showNewStatusBar(state: StatusBarState, onRetry?: () => void, notice?: string) {
  clearTimeout(hideTimer);
  document.getElementById(STATUS_BAR_ID)?.remove();
  const bar = createNewStatusBar(state, () => onRetry?.(), notice);
  bar.id = STATUS_BAR_ID;
  document.body.appendChild(bar);
  if (notice) hideTimer = setTimeout(hideStatusBar, NOTICE_DURATION_MS);
  else if (state === 'success') hideTimer = setTimeout(hideStatusBar, 2000);
}

/** notice 를 주면 상태 문구 대신 그 글을 잠깐 보인다 (다시 시도 없음) */
export function showStatusBar(state: StatusBarState, onRetry?: () => void, notice?: string) {
  shown = { state, onRetry, notice };
  if (isNewDesign()) return showNewStatusBar(state, onRetry, notice);
  // 앞서 뜬 바의 타이머가 이번 것을 일찍 지우지 않게 한다
  clearTimeout(hideTimer);

  let bar = document.getElementById(STATUS_BAR_ID);
  if (!bar) {
    bar = document.createElement('div');
    bar.id = STATUS_BAR_ID;
    bar.style.cssText = `
      position:fixed;top:0;left:0;right:0;z-index:99999;
      height:0;opacity:0;overflow:hidden;
      display:flex;align-items:center;justify-content:center;
      gap:8px;font-family:var(--dotbugi-font,inherit);font-size:13px;font-weight:500;
      transition:height 0.3s ease,opacity 0.3s ease;
    `;
    document.body.appendChild(bar);
  }

  const { bg, text } = STATUS_BAR_STYLES[state];
  bar.style.background = bg;
  bar.style.color = text;
  bar.style.height = `${STATUS_BAR_HEIGHT}px`;
  bar.style.opacity = '1';
  bar.textContent = notice ?? t(`courseStatus.bar.${state}`);

  const navbar = document.querySelector<HTMLElement>('.navbar-fixed-top');
  if (navbar) {
    navbar.style.transition = 'top 0.3s ease';
    navbar.style.top = `${STATUS_BAR_HEIGHT}px`;
  }

  if (state !== 'loading') hideTimer = setTimeout(hideStatusBar, notice ? NOTICE_DURATION_MS : 2000);
}

export function hideStatusBar() {
  shown = null;
  const bar = document.getElementById(STATUS_BAR_ID);
  if (!bar) return;
  if (isNewDesign()) return bar.remove();
  bar.style.height = '0';
  bar.style.opacity = '0';
  const navbar = document.querySelector<HTMLElement>('.navbar-fixed-top');
  if (navbar) navbar.style.top = '0';
}
