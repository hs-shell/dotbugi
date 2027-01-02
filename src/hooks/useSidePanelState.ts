import { useEffect, useState } from 'react';

import { GET_SIDE_PANEL_STATE, SIDE_PANEL_STATE, type SidePanelState } from '@/lib/sidePanel/messages';

const UNSUPPORTED: SidePanelState = { supported: false, open: false };

/** background 에 묻는 사이드 패널 지원 여부와 열림 상태. 답을 받기 전에는 null */
export function useSidePanelState(): SidePanelState | null {
  const [state, setState] = useState<SidePanelState | null>(null);

  useEffect(() => {
    let cancelled = false;
    const query = () => {
      // 지원하지 않는 브라우저의 background 는 답하지 않는다
      Promise.resolve(chrome.runtime?.sendMessage?.({ action: GET_SIDE_PANEL_STATE })).then(
        (response: Partial<SidePanelState> | undefined) => {
          if (cancelled) return;
          setState({ supported: response?.supported === true, open: response?.open === true });
        },
        () => !cancelled && setState((prev) => prev ?? UNSUPPORTED)
      );
    };
    const listener = (message: { action?: string; open?: boolean }, sender: chrome.runtime.MessageSender) => {
      if (sender.id !== chrome.runtime.id || message.action !== SIDE_PANEL_STATE) return;
      setState({ supported: true, open: message.open === true });
    };
    // 가려진 동안 놓친 변화(service worker 재시작, 다른 창으로 옮긴 탭)를 다시 맞춘다
    const handleVisibility = () => document.visibilityState === 'visible' && query();

    chrome.runtime?.onMessage?.addListener(listener);
    document.addEventListener('visibilitychange', handleVisibility);
    query();
    return () => {
      cancelled = true;
      chrome.runtime?.onMessage?.removeListener(listener);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return state;
}
