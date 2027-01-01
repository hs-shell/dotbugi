import i18n from '@/i18n';

const STYLE_ID = 'dotbugi-fonts';
export const FONT_VARIABLE = '--dotbugi-font';

// 글꼴에 없는 글자(한글, 드문 한자)는 뒤의 시스템 글꼴로 나온다
const FAMILIES: Record<string, string> = {
  ja: `'Dotboogi JP',-apple-system,BlinkMacSystemFont,'Segoe UI','Hiragino Sans','Yu Gothic UI','Malgun Gothic','Apple SD Gothic Neo',system-ui,sans-serif`,
  zh: `'Dotboogi SC',-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei','Malgun Gothic','Apple SD Gothic Neo',system-ui,sans-serif`,
};

const face = (family: string, file: string, weight: string) =>
  `@font-face{font-family:'${family}';src:url('${chrome.runtime.getURL(`fonts/${file}`)}') format('woff2');font-weight:${weight};font-display:swap}`;

function applyFont(language: string) {
  const family = FAMILIES[language];
  if (family) document.documentElement.style.setProperty(FONT_VARIABLE, family);
  else document.documentElement.style.removeProperty(FONT_VARIABLE);
}

/**
 * 일본어·중국어 글꼴을 준비하고 언어를 따라 바꾼다.
 * @font-face 는 Shadow DOM 안에서 무시되므로 문서에 넣고, 쓸 글꼴은 Shadow DOM 까지 상속되는 CSS 변수로 알린다.
 * 파일은 그 글꼴로 글자를 그릴 때만 받으므로 한국어·영어에서는 받지 않는다.
 */
export function startFonts() {
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = [
    face('Dotboogi JP', 'ja-400.woff2', '400'),
    face('Dotboogi JP', 'ja-500.woff2', '500'),
    face('Dotboogi JP', 'ja-700.woff2', '700'),
    face('Dotboogi SC', 'zh.woff2', '400 700'),
  ].join('\n');
  document.head.appendChild(style);

  applyFont(i18n.language);
  i18n.on('languageChanged', applyFont);
}
