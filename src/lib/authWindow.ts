// Google 로그인 화면이 스크롤 없이 들어가는 크기. 브라우저가 여는 기본 창(800x600)은 작다
const AUTH_WINDOW_WIDTH = 1040;
const AUTH_WINDOW_HEIGHT = 800;
// 로그인 창이 안 뜨면(탭으로 열리는 경우) 나중에 열린 다른 팝업을 건드리지 않게 그만 기다린다
const WAIT_MS = 10_000;

async function enlarge(popup: chrome.windows.Window): Promise<void> {
  if (popup.id === undefined) return;
  const browser = await chrome.windows.getLastFocused({ windowTypes: ['normal'] });
  const { left = 0, top = 0, width: maxWidth = AUTH_WINDOW_WIDTH, height: maxHeight = AUTH_WINDOW_HEIGHT } = browser;
  // 브라우저 창보다 크게 늘리지 않되, 원래 크기보다 줄이지도 않는다
  const width = Math.max(popup.width ?? 0, Math.min(AUTH_WINDOW_WIDTH, maxWidth));
  const height = Math.max(popup.height ?? 0, Math.min(AUTH_WINDOW_HEIGHT, maxHeight));
  const centered = {
    left: Math.max(0, Math.round(left + (maxWidth - width) / 2)),
    top: Math.max(0, Math.round(top + (maxHeight - height) / 2)),
  };
  try {
    await chrome.windows.update(popup.id, { width, height, ...centered });
  } catch {
    // 브라우저 창이 화면 밖에 걸쳐 있으면 위치 때문에 거절된다. 크기만이라도 키운다
    await chrome.windows.update(popup.id, { width, height });
  }
}

/** chrome.identity 는 로그인 창 크기를 정할 수 없어서, 창이 뜨면 바로 키운다. 돌려준 함수를 부르면 그만 기다린다 */
export function enlargeNextAuthWindow(): () => void {
  const stop = () => {
    clearTimeout(timer);
    chrome.windows.onCreated.removeListener(onCreated);
  };
  const onCreated = (created: chrome.windows.Window) => {
    if (created.type !== 'popup') return;
    stop();
    // 크기를 못 바꿔도 로그인은 그대로 할 수 있다
    enlarge(created).catch(() => {});
  };
  const timer = setTimeout(stop, WAIT_MS);
  chrome.windows.onCreated.addListener(onCreated);
  return stop;
}
