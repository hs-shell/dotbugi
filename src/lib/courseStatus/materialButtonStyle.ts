// 이전 디자인: 영상 다운로드 버튼(downloadButton.ts)과 같은 색·높이에 글자를 넣는다
export const MATERIAL_STYLE = `
:host{all:initial;display:inline-flex;align-items:center;gap:6px;margin-left:10px;vertical-align:middle;
  font:600 11px/1.4 var(--dotbugi-font,system-ui,-apple-system,sans-serif);font-variant-numeric:tabular-nums}
button,.saved{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;
  height:24px;padding:0 8px;border-radius:6px;border:1px solid #e4e4e7;white-space:nowrap;color:#71717a}
button{cursor:pointer;transition:background-color .15s,color .15s}
button:hover{background-color:#e4e4e7;color:#18181b}
button:focus-visible{outline:2px solid #a1a1aa;outline-offset:1px}
.cancel{min-width:96px;color:#f59e0b;
  background-image:linear-gradient(to right,#fef3c7 var(--percent,0%),transparent var(--percent,0%))}
.saved{color:#16a34a}
button[hidden],.saved[hidden],.msg:empty{display:none}
svg{display:none;width:14px;height:14px}
.cancel:hover .progress,.cancel:focus-visible .progress{display:none}
.cancel:hover svg,.cancel:focus-visible svg{display:block}
.msg{font-weight:500;color:#b91c1c}
`;

export const NEW_MATERIAL_STYLE = `
:host{all:initial;display:inline-flex;align-items:center;margin-left:10px;vertical-align:middle;
  font:500 12px/1 var(--dotbugi-font,-apple-system,BlinkMacSystemFont,'Segoe UI','Malgun Gothic','Apple SD Gothic Neo','Yu Gothic',system-ui,sans-serif);
  font-variant-numeric:tabular-nums}
button,.saved{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;
  height:21px;padding:1px 7px 0;border:1px solid #26211c;background-color:#ffffff;color:#26211c;white-space:nowrap}
button{cursor:pointer;transition:background-color .15s}
.start:hover{background-color:#efe9e0}
button:focus-visible{outline:2px solid #7b2f31;outline-offset:2px}
.cancel{min-width:116px;
  background-image:linear-gradient(to right,#dccfb9 var(--percent,0%),transparent var(--percent,0%))}
.saved{border-color:#dcebe0;background-color:#dcebe0;color:#1f5c36}
button[hidden],.saved[hidden]{display:none}
svg{display:none;width:11px;height:11px}
.cancel:hover .progress,.cancel:focus-visible .progress{display:none}
.cancel:hover svg,.cancel:focus-visible svg{display:block}
.msg{font-weight:500;color:#7b2f31}
.msg:not(:empty){margin-left:6px}
.msg.quiet{position:absolute;width:1px;height:1px;margin:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
`;
