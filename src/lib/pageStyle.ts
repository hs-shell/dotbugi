const STYLE_ID = 'dotbugi-page-style';

/** LMS 페이지 CSS 가 새 디자인 요소에 번지지 않도록 모든 속성을 되돌리고 시작한다 */
export const PAGE_RESET = `all:initial;box-sizing:border-box;text-shadow:none;
  font-family:var(--dotbugi-font,-apple-system,BlinkMacSystemFont,'Segoe UI','Malgun Gothic','Apple SD Gothic Neo','Yu Gothic',system-ui,sans-serif);`;

export const RUN_CLASS = 'dotbugi-page-run';

// 인라인 스타일로 쓸 수 없는 것(포커스 테두리·키프레임)만 문서에 넣는다. all:initial 인라인 값을 이겨야 해서 !important
const CSS = `
[data-dotbugi-focus]:focus-visible{outline:2px solid #7b2f31 !important;outline-offset:2px !important}
#dotbugi-status-bar [data-dotbugi-focus]:focus-visible,#dotbugi-auto-refresh-banner [data-dotbugi-focus]:focus-visible{outline-color:#fff !important;outline-offset:-2px !important}
/* 같은 자리에 잠깐 뜨는 다운로드 알림과 겹치지 않게 한다 */
body:has(>#dotbugi-status-bar[role=status])>#dotbugi-auto-refresh-banner{display:none !important}
@keyframes dotbugi-page-run{from{left:-30%}to{left:100%}}
.${RUN_CLASS}{animation:dotbugi-page-run 1.4s linear infinite}
@media (prefers-reduced-motion:reduce){.${RUN_CLASS}{animation:none;left:0 !important;width:100% !important}}
`;

export function ensurePageStyle() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = CSS;
  document.head.appendChild(style);
}
