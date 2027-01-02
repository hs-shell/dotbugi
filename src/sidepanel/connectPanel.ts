import { CLOSE_SIDE_PANEL, SIDE_PANEL_PORT_PREFIX } from '@/lib/sidePanel/messages';

/** 패널이 열려 있음을 background 에 알리고, 이 창의 손잡이를 다시 누르면 닫는다 */
export function connectPanel() {
  // 받는 쪽(registerSidePanel)이 없는 버전에서는 연결이 바로 끊겨 재연결이 반복된다
  if (!chrome.sidePanel?.open) return;

  let windowId: number | undefined;
  chrome.runtime.onMessage.addListener((message, sender) => {
    if (sender.id !== chrome.runtime.id || message.action !== CLOSE_SIDE_PANEL) return;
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
