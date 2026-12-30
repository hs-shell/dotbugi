import { registerConnectListener } from '@/lib/mcpConnect/registerConnectListener';
import { clearWebAuthToken, getWebAuthToken, isGoogleChrome } from '@/lib/webAuthFlow';

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // OAuth 토큰을 다루므로 이 확장 자신의 컨텍스트(콘텐츠 스크립트 등)가 보낸 메시지만 받는다
  if (sender.id !== chrome.runtime.id) return;
  if (message.action === 'getAuthToken' && !isGoogleChrome()) {
    getWebAuthToken(message.interactive ?? true).then(
      (token) => sendResponse({ token }),
      (e: unknown) => sendResponse({ token: null, error: e instanceof Error ? e.message : String(e) })
    );
    return true;
  } else if (message.action === 'getAuthToken') {
    chrome.identity.getAuthToken({ interactive: message.interactive ?? true }, (token) => {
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

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    chrome.tabs.create({ url: 'https://hs-shell.github.io/dotboogi/' });
  }
});

chrome.action.onClicked.addListener(() => {
  const BASE_URL = 'https://hs-shell.github.io/dotboogi/';
  const LANG_PATHS: Record<string, string> = { en: 'en/', ja: 'ja/', zh: 'zh/' };

  chrome.storage.local.get<{ language?: string }>('language', (result) => {
    const langPath = LANG_PATHS[result.language ?? ''] ?? '';
    chrome.tabs.create({ url: BASE_URL + langPath });
  });
});

registerConnectListener();
