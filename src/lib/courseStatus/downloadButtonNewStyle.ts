// 새 디자인의 강의 페이지 다운로드 태그 (downloadButton.ts 의 Shadow DOM 에 넣는다). 모든 상태가 42×21px 로 같다
export const NEW_DOWNLOAD_STYLE = `
:host{all:initial;position:relative;display:inline-flex;align-items:center;margin:0 5px;vertical-align:middle;
  font:700 12px/1 var(--dotbugi-font,-apple-system,BlinkMacSystemFont,'Segoe UI','Malgun Gothic','Apple SD Gothic Neo','Yu Gothic',system-ui,sans-serif);
  font-variant-numeric:tabular-nums}
button,.saved{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;
  width:42px;height:21px;border:1px solid #26211c;background-color:#ffffff;color:#26211c}
button{cursor:pointer;transition:background-color .15s}
.start:hover{background-color:#efe9e0}
button:focus-visible{outline:2px solid #7b2f31;outline-offset:2px}
.cancel{background-image:linear-gradient(to right,#dccfb9 var(--percent,0%),transparent var(--percent,0%))}
.saved{border-color:#dcebe0;background-color:#dcebe0;color:#1f5c36}
button[hidden],.saved[hidden]{display:none}
svg{width:13px;height:13px}
.saved svg{animation:saved-in 250ms cubic-bezier(.34,1.56,.64,1) both}
@keyframes saved-in{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.saved svg{animation:none}}
.cancel svg{display:none}
.cancel:hover .progress,.cancel:focus-visible .progress{display:none}
.cancel:hover svg,.cancel:focus-visible svg{display:block}
.msg{font-weight:500;color:#7b2f31}
.msg:not(:empty){margin-left:6px}
.msg.quiet{position:absolute;width:1px;height:1px;margin:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
`;
