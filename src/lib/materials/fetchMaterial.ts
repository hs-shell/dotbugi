import { isLmsUrl } from '@/lib/lmsUrl';

const PLUGINFILE_PATH = '/pluginfile.php/';
const LOGIN_PATH = '/login/';
const MAIN_CONTENT_SELECTOR = '#region-main, [role="main"]';
const EMBEDDED_FILE_SELECTOR = 'a[href], iframe[src], embed[src], object[data]';

// 오류 메시지에는 URL·파일 이름을 넣지 않는다 (로그에 남는다)
async function request(url: string, signal: AbortSignal): Promise<Response> {
  if (!isLmsUrl(url)) throw new Error('LMS 출처가 아닌 자료 주소');
  const response = await fetch(url, { credentials: 'include', signal });
  if (!isLmsUrl(response.url)) throw new Error('LMS 밖으로 이동한 자료 요청');
  if (new URL(response.url).pathname.includes(LOGIN_PATH)) throw new Error('로그인이 필요함');
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response;
}

/** HTML 로 온 것도 pluginfile 주소면 진짜 .html 자료다 */
function isFile(response: Response): boolean {
  if (new URL(response.url).pathname.includes(PLUGINFILE_PATH)) return true;
  return !response.headers.get('content-type')?.toLowerCase().includes('text/html');
}

/** 파일 링크가 하나일 때만 돌려준다. 여럿이면 어느 것이 자료인지 알 수 없다 */
function findPluginfile(html: string, baseUrl: string): string | null {
  const main = new DOMParser().parseFromString(html, 'text/html').querySelector(MAIN_CONTENT_SELECTOR);
  const found = new Set<string>();
  for (const el of main?.querySelectorAll(EMBEDDED_FILE_SELECTOR) ?? []) {
    const value = el.getAttribute('href') ?? el.getAttribute('src') ?? el.getAttribute('data');
    if (!value) continue;
    const url = new URL(value, baseUrl);
    if (isLmsUrl(url.href) && url.pathname.includes(PLUGINFILE_PATH)) found.add(url.href);
  }
  return found.size === 1 ? [...found][0] : null;
}

/**
 * 자료의 view 주소에서 파일 응답을 얻는다. 중간 페이지라면 본문의 파일 링크를 한 번만 따라간다.
 * 보기 전용(뷰어)은 우회하지 않고 실패로 둔다.
 */
export async function fetchMaterial(viewUrl: string, signal: AbortSignal): Promise<Response> {
  const response = await request(viewUrl, signal);
  if (isFile(response)) return response;

  const fileUrl = findPluginfile(await response.text(), response.url);
  if (!fileUrl) throw new Error('받을 수 있는 파일 링크가 없음');
  const file = await request(fileUrl, signal);
  if (!isFile(file)) throw new Error('파일 대신 페이지가 옴');
  return file;
}
