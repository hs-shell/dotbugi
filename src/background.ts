import { enlargeNextAuthWindow } from '@/lib/authWindow';
import { markDesignChoicePending } from '@/lib/designChoice';
import { registerConnectListener } from '@/lib/mcpConnect/registerConnectListener';
import { registerToolbarCount } from '@/lib/registerToolbarCount';
import { registerSidePanel } from '@/lib/sidePanel/registerSidePanel';
import { registerTabMute } from '@/lib/tabMute';
import { clearWebAuthToken, getWebAuthToken, isGoogleChrome } from '@/lib/webAuthFlow';

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // OAuth 토큰을 다루므로 이 확장 자신의 컨텍스트(콘텐츠 스크립트 등)가 보낸 메시지만 받는다
  if (sender.id !== chrome.runtime.id) return;
  if (message.action === 'getAuthToken' && !isGoogleChrome()) {
    const interactive = message.interactive ?? true;
    const stopWaiting = interactive ? enlargeNextAuthWindow() : undefined;
    getWebAuthToken(interactive)
      .then(
        (token) => sendResponse({ token }),
        (e: unknown) => sendResponse({ token: null, error: e instanceof Error ? e.message : String(e) })
      )
      .finally(stopWaiting);
    return true;
  } else if (message.action === 'getAuthToken') {
    const interactive = message.interactive ?? true;
    const stopWaiting = interactive ? enlargeNextAuthWindow() : undefined;
    chrome.identity.getAuthToken({ interactive }, (token) => {
      stopWaiting?.();
      if (chrome.runtime.lastError || !token) {
        sendResponse({ token: null, error: chrome.runtime.lastError?.message });
      } else {
        sendResponse({ token });
      }
    });
    return true;
  } else if (message.action === 'removeCachedAuthToken' && !isGoogleChrome()) {
    clearWebAuthToken(message.token).then(
      () => sendResponse({ success: true }),
      () => sendResponse({ success: false })
    );
    return true;
  } else if (message.action === 'removeCachedAuthToken') {
    chrome.identity.removeCachedAuthToken({ token: message.token }, () => {
      sendResponse({ success: true });
    });
    return true;
  }
});

const BASE_URL = 'https://hs-shell.github.io/dotboogi/';
const LANG_PATHS: Record<string, string> = { en: 'en/', ja: 'ja/', zh: 'zh/' };
/** 새 디자인이 처음 들어간 major 버전. 이보다 낮은 버전에서 올라온 사용자에게만 디자인을 묻는다 */
const NEW_DESIGN_MAJOR = 6;

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    // 막 설치해 저장된 언어가 없으므로 브라우저 언어를 따른다. 지원하지 않는 언어는 확장과 같이 영어로 연다
    const language = navigator.language.split('-')[0];
    const langPath = language === 'ko' ? '' : (LANG_PATHS[language] ?? LANG_PATHS.en);
    chrome.tabs.create({ url: `${BASE_URL}${langPath}welcome` });
  } else if (details.reason === 'update' && Number(details.previousVersion?.split('.')[0]) < NEW_DESIGN_MAJOR) {
    markDesignChoicePending();
  }
});

chrome.action.onClicked.addListener(() => {
  chrome.storage.local.get<{ language?: string }>('language', (result) => {
    const langPath = LANG_PATHS[result.language ?? ''] ?? '';
    chrome.tabs.create({ url: BASE_URL + langPath });
  });
});

registerConnectListener();
registerSidePanel();
registerToolbarCount();
registerTabMute();
