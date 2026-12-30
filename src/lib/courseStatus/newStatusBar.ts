import i18n from '@/i18n';
import { ensurePageStyle, PAGE_RESET, RUN_CLASS } from '@/lib/pageStyle';

import type { StatusBarState } from './statusBar';

const t = (key: string) => i18n.t(`courseStatus.banner.${key}`, { ns: 'common' });

const CHIPS = {
  success: { label: 'done', colors: 'background:#dcebe0;color:#1f5c36;' },
  error: { label: 'failed', colors: 'background:#7b2f31;color:#ffffff;' },
};

const TEXT = 'font-size:13px;line-height:1;font-weight:500;color:#ffffff;white-space:nowrap;';

function span(text: string, style: string) {
  const el = document.createElement('span');
  el.textContent = text;
  el.style.cssText = `${PAGE_RESET}${TEXT}${style}`;
  return el;
}

/** 강의 페이지 상단 배너 (새 디자인) */
export function createNewStatusBar(state: StatusBarState, onRetry: () => void, notice?: string): HTMLElement {
  ensurePageStyle();
  const bar = document.createElement('div');
  bar.setAttribute('role', 'status');
  bar.style.cssText = `${PAGE_RESET}position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:99999;
    display:inline-flex;align-items:center;height:36px;overflow:hidden;
    background:#26211c;border:1px solid #26211c;`;

  if (state !== 'loading') {
    const chip = CHIPS[state];
    bar.append(
      span(
        t(chip.label),
        `align-self:stretch;display:flex;align-items:center;padding:0 11px;font-weight:700;${chip.colors}`
      )
    );
  }
  bar.append(span(notice ?? t(state === 'loading' ? 'loading' : 'title'), 'padding:0 14px;'));

  if (state === 'loading') {
    const run = document.createElement('span');
    run.className = RUN_CLASS;
    run.setAttribute('aria-hidden', 'true');
    run.style.cssText = 'position:absolute;left:0;bottom:0;width:30%;height:3px;background:#e39a94;';
    bar.append(run);
  }
  if (state === 'error' && !notice) {
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = t('retry');
    retry.setAttribute('data-dotbugi-focus', '');
    retry.style.cssText = `${PAGE_RESET}${TEXT}height:34px;padding:0 14px 0 0;font-weight:700;
      text-decoration:underline;text-underline-offset:3px;cursor:pointer;`;
    retry.addEventListener('click', onRetry);
    bar.append(retry);
  }
  return bar;
}
