// LMS CSS 가 새지 않도록 글꼴·색은 host 가 아니라 shadow 안의 요소에 준다
const QUIET_TEXT = `font:400 13px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI','Malgun Gothic','Apple SD Gothic Neo','Yu Gothic',system-ui,sans-serif;
  font-variant-numeric:tabular-nums;color:#26211c;white-space:nowrap`;

const HOST_STYLE = `
:host{all:initial;display:inline-flex;align-items:center;gap:8px;margin-left:12px;vertical-align:middle}
.none{${QUIET_TEXT}}
.none:empty{display:none}
button{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;
  white-space:nowrap;cursor:pointer;transition:background-color .15s}
`;

// 이전 디자인: 자료 받기 버튼(materialButtonStyle.ts)과 같은 모양
export const ABSENCE_STYLE = `${HOST_STYLE}
button{height:24px;padding:0 8px;border-radius:6px;border:1px solid #e4e4e7;color:#71717a;
  font:600 11px/1.4 system-ui,-apple-system,sans-serif}
button:hover{background-color:#e4e4e7;color:#18181b}
button:focus-visible{outline:2px solid #a1a1aa;outline-offset:1px}
`;

export const NEW_ABSENCE_STYLE = `${HOST_STYLE}
button{height:21px;padding:1px 7px 0;border:1px solid #26211c;background-color:#ffffff;color:#26211c;
  font:500 12px/1 -apple-system,BlinkMacSystemFont,'Segoe UI','Malgun Gothic','Apple SD Gothic Neo','Yu Gothic',system-ui,sans-serif}
button:hover{background-color:#efe9e0}
button:focus-visible{outline:2px solid #7b2f31;outline-offset:2px}
`;

export const ABSENCE_COUNT_STYLE = `
:host{all:initial;margin-left:8px}
span{${QUIET_TEXT}}
`;
