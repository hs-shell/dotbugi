import { DASHBOARD_PLACE_KEY, toPlace } from '@/lib/dashboardPlace';
import { DESIGN_KEY, toDesign } from '@/lib/designSetting';
import { logger } from '@/lib/logger';

import { GET_SIDE_PANEL_STATE, SIDE_PANEL_PORT_PREFIX, SIDE_PANEL_STATE, TOGGLE_SIDE_PANEL } from './messages';

/** 새 디자인에서 사이드 패널을 고른 경우에만 패널을 켜고, 툴바 아이콘이 패널을 여닫게 한다 */
function syncPanelSettings() {
  chrome.storage.local.get([DASHBOARD_PLACE_KEY, DESIGN_KEY], (result) => {
    const side = toPlace(result?.[DASHBOARD_PLACE_KEY]) === 'side' && toDesign(result?.[DESIGN_KEY]) === 'new';
    // 끄면 Chrome 의 사이드 패널 목록에서도 빠지고 열려 있던 패널이 닫힌다
    chrome.sidePanel.setOptions({ enabled: side }).catch((e: unknown) => logger.general.warn('setOptions 실패:', e));
    chrome.sidePanel
      .setPanelBehavior({ openPanelOnActionClick: side })
      .catch((e: unknown) => logger.general.warn('setPanelBehavior 실패:', e));
  });
}

async function broadcast(windowId: number, open: boolean) {
  const tabs = await chrome.tabs.query({ windowId });
  for (const tab of tabs) {
    // content script 가 없는 탭은 받는 쪽이 없어 실패한다
    if (tab.id !== undefined) chrome.tabs.sendMessage(tab.id, { action: SIDE_PANEL_STATE, open }).catch(() => {});
  }
}

/** (background) 사이드 패널 열기, 열림 상태 알림, 툴바 동작. API 가 없는 브라우저에서는 아무것도 하지 않는다 */
export function registerSidePanel(): void {
  // open() 은 Chrome 116 부터라 sidePanel 만 있는 버전도 지원하지 않는 것으로 본다
  if (!chrome.sidePanel?.open) return;

  // 열려 있는 패널의 port → 창 id. getContexts 는 사이드 패널의 windowId 를 -1 로 줄 때가 있어 쓰지 않는다.
  // service worker 가 다시 떠도 패널이 곧바로 재연결해 채운다
  const panels = new Map<chrome.runtime.Port, number>();
  const isPanelOpen = (windowId: number | undefined) => [...panels.values()].includes(windowId ?? -1);

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (sender.id !== chrome.runtime.id) return;
    const windowId = sender.tab?.windowId;
    if (message.action === TOGGLE_SIDE_PANEL && windowId !== undefined) {
      // 사용자 제스처가 살아 있도록 첫 비동기 호출이어야 한다 (앞에서 await 하면 열리지 않는다)
      chrome.sidePanel.open({ windowId }).catch((e: unknown) => logger.general.warn('사이드 패널 열기 실패:', e));
    } else if (message.action === GET_SIDE_PANEL_STATE) {
      sendResponse({ supported: true, open: isPanelOpen(windowId) });
    }
  });

  // X 로 닫는 것까지 알 수 있는 방법이 port 끊김이다
  chrome.runtime.onConnect.addListener((port) => {
    if (port.sender?.id !== chrome.runtime.id || !port.name.startsWith(SIDE_PANEL_PORT_PREFIX)) return;
    const windowId = Number(port.name.slice(SIDE_PANEL_PORT_PREFIX.length));
    panels.set(port, windowId);
    broadcast(windowId, true);
    port.onDisconnect.addListener(() => {
      panels.delete(port);
      broadcast(windowId, isPanelOpen(windowId));
    });
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && (changes[DASHBOARD_PLACE_KEY] || changes[DESIGN_KEY])) syncPanelSettings();
  });
  // 브라우저를 켰을 때도 service worker 가 깨어나 맞추도록 등록한다 (설치·업데이트는 onInstalled 로 깨어난다)
  chrome.runtime.onStartup.addListener(syncPanelSettings);
  syncPanelSettings();
}
