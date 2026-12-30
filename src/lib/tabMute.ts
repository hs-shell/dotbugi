import { logger } from '@/lib/logger';

const SET_TAB_MUTED = 'setTabMuted';
const GET_TAB_MUTED = 'getTabMuted';

/** (content script) 이 탭의 음소거를 바꾼다. force 가 아니면 사용자가 직접 끈 탭은 다시 켜지 않는다 */
export async function requestTabMute(muted: boolean, force = false): Promise<boolean> {
  try {
    return (await chrome.runtime.sendMessage({ action: SET_TAB_MUTED, muted, force })) === true;
  } catch {
    return false;
  }
}

/** (content script) 이 탭이 음소거 상태인지. 알 수 없으면 null */
export async function readTabMuted(): Promise<boolean | null> {
  try {
    return (await chrome.runtime.sendMessage({ action: GET_TAB_MUTED })) ?? null;
  } catch {
    return null;
  }
}

async function setTabMuted(tabId: number, muted: boolean, force: boolean): Promise<boolean> {
  const { mutedInfo } = await chrome.tabs.get(tabId);
  if (!!mutedInfo?.muted === muted) return true;
  if (!muted && !force && mutedInfo?.extensionId !== chrome.runtime.id) return false;
  await chrome.tabs.update(tabId, { muted });
  return true;
}

/** (background) 플레이어가 있는 탭의 음소거. 영상이 아니라 탭을 끄면 '소리 나는 탭'으로 남아 백그라운드에서 느려지지 않는다 */
export function registerTabMute(): void {
  // 멈췄다가 바로 시작할 때 끄고 켜는 순서가 뒤바뀌지 않게 차례로 처리한다
  let queue: Promise<unknown> = Promise.resolve();

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    const tabId = sender.tab?.id;
    if (sender.id !== chrome.runtime.id || tabId === undefined) return;
    if (message.action === SET_TAB_MUTED) {
      queue = queue
        .then(() => setTabMuted(tabId, message.muted, message.force))
        .catch((e: unknown) => {
          logger.player.warn('탭 음소거 실패:', e);
          return false;
        })
        .then(sendResponse);
      return true;
    }
    if (message.action === GET_TAB_MUTED) {
      chrome.tabs.get(tabId).then(
        (tab) => sendResponse(!!tab.mutedInfo?.muted),
        () => sendResponse(null)
      );
      return true;
    }
  });
}
