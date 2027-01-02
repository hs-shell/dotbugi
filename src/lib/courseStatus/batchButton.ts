import i18n from '@/i18n';
import { isNewDesign, onPageDesignChange } from '@/lib/pageDesign';
import { cancelVodDownload, type VodBatchResult } from '@/lib/vodDownload/controller';

import { MATERIAL_STYLE, NEW_MATERIAL_STYLE } from './materialButtonStyle';
import { showStatusBar } from './statusBar';

const MESSAGE_DURATION_MS = 4000;
const CANCEL_ICON =
  '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2 2l8 8M10 2l-8 8"/></svg>';

const t = (key: string, options?: Record<string, number>) => i18n.t(key, { ns: 'common', ...options });

interface BatchButtonOptions {
  /** 중복으로 붙이지 않으려고 찾는 속성 */
  attr: string;
  /** 문구 묶음. `<묶음>.download` 등을 쓴다 */
  texts: 'materials' | 'weekDownload';
  total: number;
  run: (onProgress: (index: number) => void) => Promise<VodBatchResult>;
}

/** 폴더를 한 번 골라 여러 개를 받는 버튼. 진행·취소·저장됨을 버튼 안에서 보여 준다 */
export function createBatchButton({ attr, texts, total, run }: BatchButtonOptions): HTMLElement {
  const host = document.createElement('span');
  host.setAttribute(attr, '');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style></style>
<button type="button" class="start"></button>
<button type="button" class="cancel" hidden><span class="progress"></span>${CANCEL_ICON}</button>
<span class="saved" hidden></span>
<span class="msg" role="status" aria-live="polite"></span>`;

  const style = root.querySelector('style') as HTMLStyleElement;
  const start = root.querySelector('.start') as HTMLButtonElement;
  const cancel = root.querySelector('.cancel') as HTMLButtonElement;
  const saved = root.querySelector('.saved') as HTMLSpanElement;
  const progress = root.querySelector('.progress') as HTMLSpanElement;
  const msg = root.querySelector('.msg') as HTMLSpanElement;

  // 몇 번째를 받는 중인지 (0 이면 받는 중이 아님)
  let index = 0;
  let isSaved = false;

  const render = () => {
    start.hidden = index > 0 || isSaved;
    cancel.hidden = index === 0;
    saved.hidden = !isSaved;
    start.textContent = t(`${texts}.download`, { count: total });
    saved.textContent = t(`${texts}.saved`, { count: total });
    progress.textContent = t(`${texts}.progress`, { index, total });
    cancel.setAttribute('aria-label', t('vodDownload.cancel'));
    cancel.style.setProperty('--percent', `${Math.floor((index / total) * 100)}%`);
  };
  render();
  i18n.on('languageChanged', render);

  const applyStyle = () => (style.textContent = isNewDesign() ? NEW_MATERIAL_STYLE : MATERIAL_STYLE);
  applyStyle();
  onPageDesignChange(applyStyle);

  let msgTimer: ReturnType<typeof setTimeout> | undefined;
  const showMessage = (state: 'cancelled' | 'busy' | 'unsupported') => {
    clearTimeout(msgTimer);
    msg.textContent = t(isNewDesign() ? `vodDownload.tag.${state}` : `vodDownload.${state}`);
    msg.classList.toggle('quiet', state === 'cancelled');
    msgTimer = setTimeout(() => (msg.textContent = ''), MESSAGE_DURATION_MS);
  };

  // 제목 옆이라 클릭이 링크 이동·LMS 핸들러로 번지지 않게 막는다
  const swallow = (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
  };

  start.addEventListener('click', async (e) => {
    swallow(e);
    msg.textContent = '';
    const result = await run((next) => {
      index = next;
      render();
    });
    index = 0;
    if (typeof result !== 'string') isSaved = result.failed === 0;
    render();
    if (result === 'dismissed') return;
    if (typeof result === 'string') return showMessage(result);
    if (result.failed) {
      const key = isNewDesign() ? `notice.${texts}Partial` : `${texts}.partial`;
      showStatusBar('error', undefined, t(key, { failed: result.failed, total }));
    }
  });

  cancel.addEventListener('click', (e) => {
    swallow(e);
    cancelVodDownload();
  });

  return host;
}
