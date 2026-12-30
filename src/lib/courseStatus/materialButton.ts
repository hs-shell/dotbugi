import i18n from '@/i18n';
import { runMaterialDownloads } from '@/lib/materials/downloadMaterials';
import { findMaterials, type Material } from '@/lib/materials/findMaterials';
import { isNewDesign, onPageDesignChange } from '@/lib/pageDesign';
import { cancelVodDownload } from '@/lib/vodDownload/controller';

import { MATERIAL_STYLE, NEW_MATERIAL_STYLE } from './materialButtonStyle';
import { showStatusBar } from './statusBar';

export const MATERIAL_HOST_ATTR = 'data-dotbugi-materials';

const MESSAGE_DURATION_MS = 4000;
// index.ts 의 강의명 선택자와 같다
const COURSE_NAME_LINK = '.coursename h1 a';
const COURSE_HEADING = '.page-header-headings h1';
const CANCEL_ICON =
  '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2 2l8 8M10 2l-8 8"/></svg>';

const t = (key: string, options?: Record<string, number>) => i18n.t(key, { ns: 'common', ...options });

function createMaterialButton(materials: Material[]): HTMLElement {
  const total = materials.length;
  const host = document.createElement('span');
  host.setAttribute(MATERIAL_HOST_ATTR, '');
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
    start.textContent = t('materials.download', { count: total });
    saved.textContent = t('materials.saved', { count: total });
    progress.textContent = t('materials.progress', { index, total });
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

  // 강의명 옆이라 클릭이 링크 이동·LMS 핸들러로 번지지 않게 막는다
  const swallow = (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
  };

  start.addEventListener('click', async (e) => {
    swallow(e);
    msg.textContent = '';
    const result = await runMaterialDownloads(materials, (next) => {
      index = next;
      render();
    });
    index = 0;
    if (typeof result !== 'string') isSaved = result.failed === 0;
    render();
    if (result === 'dismissed') return;
    if (typeof result === 'string') return showMessage(result);
    if (result.failed) {
      const key = isNewDesign() ? 'notice.materialsPartial' : 'materials.partial';
      showStatusBar('error', undefined, t(key, { failed: result.failed, total }));
    }
  });

  cancel.addEventListener('click', (e) => {
    swallow(e);
    cancelVodDownload();
  });

  return host;
}

/** 강의명 옆에 자료 전체 받기 버튼을 붙인다. 자료가 없으면 붙이지 않는다 */
export function injectMaterialButton(): void {
  if (document.querySelector(`[${MATERIAL_HOST_ATTR}]`)) return;
  const materials = findMaterials();
  if (!materials.length) return;
  const link = document.querySelector(COURSE_NAME_LINK);
  if (link) link.after(createMaterialButton(materials));
  else document.querySelector(COURSE_HEADING)?.append(createMaterialButton(materials));
}
