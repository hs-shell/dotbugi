import { fetchHtml, LOGIN_REQUIRED_PREFIX } from '@/lib/fetchHtml';

export type MainPage = { status: 'ready'; doc: Document } | { status: 'loggedOut' } | { status: 'error' };

/** 강좌 목록이 있는 LMS 메인 페이지. 네트워크·서버 오류는 로그아웃으로 보지 않는다 */
export async function loadMainPage(): Promise<MainPage> {
  try {
    return { status: 'ready', doc: await fetchHtml('/') };
  } catch (error) {
    const loggedOut = error instanceof Error && error.message.startsWith(LOGIN_REQUIRED_PREFIX);
    return { status: loggedOut ? 'loggedOut' : 'error' };
  }
}
