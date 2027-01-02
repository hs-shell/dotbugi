import { isLmsUrl, LMS_ORIGIN, urlOriginForLog } from '@/lib/lmsUrl';

const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1000;
/** 로그인 폼의 비밀번호 입력란. 폼으로 한정해 과제 본문의 입력란은 로그인 화면으로 보지 않는다 */
const LOGIN_FORM_SELECTOR =
  'form#login input[type="password"], form[action*="/login/index.php"] input[type="password"]';
/** 로그인이 필요할 때의 오류 접두어. 'HTTP ' 로 시작해 재시도하지 않는다 */
export const LOGIN_REQUIRED_PREFIX = 'HTTP 3xx';

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * LMS 페이지를 fetch하고 DOM으로 파싱하여 반환
 * 네트워크 에러(Failed to fetch) 시 최대 2회 재시도
 */
export async function fetchHtml(link: string, signal?: AbortSignal): Promise<Document> {
  // 쿠키(credentials)를 실어 보내므로 스크래핑한 외부 링크로는 요청하지 않는다. 상대 주소는 LMS 기준으로 해석
  const url = new URL(link, LMS_ORIGIN).href;
  if (!isLmsUrl(url)) throw new Error(`LMS 출처가 아닌 주소 요청을 막음: ${urlOriginForLog(url)}`);
  let lastError: unknown;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(url, {
        method: 'GET',
        credentials: 'include',
        // 리다이렉트를 따라가면 출처 검사 뒤에 다른 호스트로 요청이 나갈 수 있다 — 받기만 하고 오류로 끝낸다
        redirect: 'manual',
        signal,
      });

      // manual 리다이렉트는 opaqueredirect(status 0)로 온다. 'HTTP ' 로 시작해 재시도하지 않는다
      if (response.type === 'opaqueredirect' || (response.status >= 300 && response.status < 400)) {
        throw new Error(`${LOGIN_REQUIRED_PREFIX}: 리다이렉트는 따라가지 않음: ${link}`);
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${link}`);
      }

      const html = await response.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      // 만료 세션에 로그인 화면을 200 으로 줄 때가 있다. 빈 결과로 읽으면 저장된 데이터가 지워진다
      if (doc.querySelector(LOGIN_FORM_SELECTOR)) {
        throw new Error(`${LOGIN_REQUIRED_PREFIX}: 로그인 화면: ${link}`);
      }
      return doc;
    } catch (error) {
      lastError = error;

      // HTTP 에러(서버가 응답은 했지만 4xx/5xx)는 재시도하지 않음
      if (error instanceof Error && error.message.startsWith('HTTP ')) {
        throw error;
      }

      // 네트워크 에러(Failed to fetch)만 재시도
      if (signal?.aborted) throw error;
      if (attempt < MAX_RETRIES) {
        await wait(RETRY_DELAY_MS * (attempt + 1));
      }
    }
  }

  throw lastError;
}
