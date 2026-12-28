// 언어 메뉴로 한국어를 고른 사람이 첫 화면에서 다시 돌려보내지지 않도록 index.md 의 스크립트와 같이 쓰는 키
export const LANG_REDIRECT_KEY = 'lang-redirected-v5';

export function htmlPath(link: string): string {
  return link.endsWith('/') ? link : `${link}.html`;
}
