import { useCallback, useEffect, useState } from 'react';

import { useStoredLanguage } from '@/hooks/useStoredLanguage';
import { isLmsUrl } from '@/lib/lmsUrl';
import { loadMainPage, type MainPage } from '@/lib/sidePanel/loadMainPage';
import LoadStatus from '@/popover/dashboard/new/LoadStatus';

import PanelDashboard from './PanelDashboard';
import PanelFrame from './PanelFrame';
import PanelLogin from './PanelLogin';

export default function SidePanelApp() {
  useStoredLanguage();
  const [page, setPage] = useState<MainPage | null>(null);

  const load = useCallback(() => loadMainPage().then(setPage), []);
  useEffect(() => {
    load();
  }, [load]);

  // 로그인·네트워크가 돌아오면 스스로 다시 읽는다. 주기적으로 조회하지 않고 보일 때와 LMS 탭이 열렸을 때만
  const waiting = page !== null && page.status !== 'ready';
  useEffect(() => {
    if (!waiting) return;
    const handleVisibility = () => document.visibilityState === 'visible' && load();
    const handleTab = (_id: number, info: chrome.tabs.OnUpdatedInfo, tab: chrome.tabs.Tab) => {
      if (info.status === 'complete' && isLmsUrl(tab.url)) load();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    chrome.tabs.onUpdated.addListener(handleTab);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      chrome.tabs.onUpdated.removeListener(handleTab);
    };
  }, [waiting, load]);

  // 새로고침이 실패하면 로그인이 풀린 것인지 확인한다
  const recheck = useCallback(
    () =>
      loadMainPage().then((next) => {
        if (next.status === 'loggedOut') setPage(next);
      }),
    []
  );

  if (page?.status === 'ready') return <PanelDashboard coursesDocument={page.doc} onError={recheck} />;

  return (
    <PanelFrame>
      {/* 헤더와 탭이 들어올 자리를 비워, 대시보드로 바뀔 때 빈 칸이 움직이지 않게 한다 */}
      {page === null && <div className="h-[97px] shrink-0" />}
      {page?.status === 'loggedOut' ? <PanelLogin /> : <LoadStatus isPending={page === null} />}
    </PanelFrame>
  );
}
