import { SIDE_PANEL_PORT_PREFIX, TOGGLE_SIDE_PANEL } from '@/lib/sidePanel/messages';

/** 패널이 열려 있음을 background 에 알리고, 이 창의 손잡이를 다시 누르면 닫는다 */
export function connectPanel() {
  // 받는 쪽(registerSidePanel)이 없는 버전에서는 연결이 바로 끊겨 재연결이 반복된다
  if (!chrome.sidePanel?.open) return;

  let windowId: number | undefined;
  // 이 패널을 연 클릭의 메시지는 리스너를 달기 전에 지나가므로 스스로 닫히지 않는다
  chrome.runtime.onMessage.addListener((message, sender) => {
    if (sender.id !== chrome.runtime.id || message.action !== TOGGLE_SIDE_PANEL) return;
    if (windowId !== undefined && sender.tab?.windowId === windowId) window.close();
  });

  // service worker 가 내려가면 port 가 끊긴다. 다시 연결해 깨우고 열림 상태를 알린다
  const connect = () =>
    chrome.runtime.connect({ name: `${SIDE_PANEL_PORT_PREFIX}${windowId}` }).onDisconnect.addListener(connect);

  chrome.windows.getCurrent().then((current) => {
    windowId = current.id;
    connect();
  });
}
