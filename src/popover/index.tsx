import React from 'react';
import { createRoot } from 'react-dom/client';
import '@/i18n';
import { startFonts } from '@/lib/fonts';
import Dashboard from './dashboard/Dashboard';
import DesignChoiceDialog from './designChoice/DesignChoiceDialog';
import styles from '@/styles/shadow.css?inline';
import { createShadowRoot } from '@/popover/lib/createShadowRoot';
import { ShadowRootContext } from '@/popover/lib/ShadowRootContext';
import { TooltipProvider } from '@/components/ui/tooltip';
import PlayerApp from '@/popover/player/App';
import { mountSideHandle } from '@/popover/handle/mountSideHandle';
import { injectCourseToggles } from '@/lib/injectCourseToggles';
import { injectAbsenceButton } from '@/lib/absenceButton';
import { injectCourseStatus } from '@/lib/courseStatus';
import { relayConnectRequest } from '@/lib/mcpConnect/relayConnectRequest';
import { loadAutoRefresh, loadOffHidden, loadPausedUntil } from '@/lib/autoRefreshSetting';
import { renderAutoRefreshBanner } from '@/lib/autoRefreshBanner';
import { getLastRequestTime } from '@/lib/cache';
import { isNewDesign, startPageDesign } from '@/lib/pageDesign';
import { refreshOnMainPage } from '@/lib/pageRefresh';

const HANSUNG_URL = 'https://learn.hansung.ac.kr/';
const footer = document.getElementById('page-footer');
const leftMenus = document.getElementsByClassName('left-menus');

startFonts();

// dotbugi-mcp 연결 요청(#dotbugi-connect=…) 처리 — 해시를 지우므로 url 을 읽기 전에 실행
relayConnectRequest();

const url = window.location.href;

// 페이지에 넣는 요소는 설정을 읽은 뒤에 그려 다른 디자인이 잠깐 비치지 않게 한다
const designReady = url.startsWith(HANSUNG_URL) ? startPageDesign() : Promise.resolve();

if (footer && url === HANSUNG_URL) {
  injectCourseToggles();
  designReady.then(injectAbsenceButton);
  const backtop = document.getElementById('back-top') as HTMLDivElement;
  if (backtop) backtop.remove();

  footer.style.paddingBottom = '24px';

  const placeholder = document.createElement('div');
  placeholder.id = 'footer-placeholder';
  placeholder.style.display = 'block';
  placeholder.style.position = 'relative';
  placeholder.style.bottom = '8px';
  // LMS 공지 팝업(누를 때마다 51부터 올라간다)보다 위, LMS 확인 창(1050)보다 아래
  placeholder.style.zIndex = '1000';
  placeholder.style.height = '80px';
  placeholder.style.backgroundColor = 'transparent';
  footer.prepend(placeholder);

  const host = document.createElement('div');
  host.id = 'extension-content-root';
  host.style.display = 'block';
  host.style.position = 'relative';
  host.style.bottom = '8px';
  host.style.zIndex = '100';
  host.style.backgroundColor = 'transparent';
  placeholder.append(host);

  const shadowRoot = createShadowRoot(host, [styles], 'popover');

  createRoot(shadowRoot).render(
    <ShadowRootContext.Provider value={shadowRoot}>
      <React.StrictMode>
        <TooltipProvider>
          <Dashboard />
          <DesignChoiceDialog />
        </TooltipProvider>
      </React.StrictMode>
    </ShadowRootContext.Provider>
  );
}

// 사이드 패널을 쓰면 모든 LMS 페이지에 손잡이를 둔다 (쓰지 않으면 아무것도 그리지 않는다)
if (url.startsWith(HANSUNG_URL)) {
  mountSideHandle(styles);
}

const isCoursePage = url.includes('/course/view.php?id=') && url.startsWith(HANSUNG_URL);

// 강의 페이지에서 트래킹 상태 배지 주입
if (isCoursePage) {
  designReady.then(injectCourseStatus);
}

// 대시보드·강의 페이지는 각자 배너를 띄운다. 그 밖의 페이지에서는 메인 페이지로 가서 새로고침한다
if (url !== HANSUNG_URL && !isCoursePage && url.startsWith(HANSUNG_URL)) {
  Promise.all([loadAutoRefresh(), loadPausedUntil(), loadOffHidden(), getLastRequestTime(), designReady]).then(
    ([enabled, paused, hidden, lastRefreshed]) => {
      if (enabled || paused || (hidden && isNewDesign())) return;
      renderAutoRefreshBanner(lastRefreshed, 'idle', refreshOnMainPage);
    }
  );
}

if (leftMenus.length === 2 && url.startsWith(HANSUNG_URL)) {
  const leftMenu = leftMenus[0];

  const host = document.createElement('div');
  host.id = 'dotbugi-player';
  host.style.backgroundColor = 'transparent';
  leftMenu.append(host);

  const shadowRoot = createShadowRoot(host, [styles], 'player');

  createRoot(shadowRoot).render(
    <ShadowRootContext.Provider value={shadowRoot}>
      <React.StrictMode>
        <PlayerApp />
      </React.StrictMode>
    </ShadowRootContext.Provider>
  );
}
