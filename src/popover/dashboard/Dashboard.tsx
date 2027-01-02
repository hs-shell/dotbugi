import { Popover, PopoverTrigger } from '@/components/ui/popover';
import { useEffect, useRef, useState } from 'react';
import icon from '@/assets/icon.webp';
import exit from '@/assets/exit.webp';
import StickyPopoverTrigger from './components/StickyPopoverTrigger';
import InfoBubble from './components/InfoBubble';
import NotificationBubble from './components/NotificationBubble';
import ClassicDashboard from './ClassicDashboard';
import { noticesBesideList } from './new/firstLoad';
import AutoRefreshOff from './new/AutoRefreshOff';
import DownloadToast from './new/DownloadToast';
import NewPopover from './new/NewPopover';
import NewTrigger from './new/NewTrigger';
import Notices from './new/Notices';
import { withUndated } from './new/withUndated';
import { useDashboard } from '@/hooks/useDashboard';
import { useDashboardPlace } from '@/hooks/useDashboardPlace';
import { useDesignSetting } from '@/hooks/useDesignSetting';
import { publishPageRefresh } from '@/lib/pageRefresh';

const BUBBLE_DISMISS_KEY = 'dotbugi_bubble_dismissed';
const BUBBLE_DISMISS_DURATION = import.meta.env.VITE_MOCK ? 1000 * 30 : 1000 * 60 * 60; // mock: 30초, prod: 1시간

function isBubbleDismissed(): boolean {
  const raw = localStorage.getItem(BUBBLE_DISMISS_KEY);
  if (!raw) return false;
  return Date.now() - parseInt(raw, 10) < BUBBLE_DISMISS_DURATION;
}

export default function Dashboard() {
  const data = useDashboard();
  const setting = useDesignSetting();
  const { place, open: panelOpen } = useDashboardPlace(setting);
  // 사이드 패널을 쓰면 LMS 화면의 버튼·팝오버는 그리지 않는다. 데이터 불러오기와 배너, 알림은 그대로 둔다
  const design = place === 'page' ? setting : null;
  const newData = withUndated(data);
  const { notifications, dismissNotification, taskCount, remainingTime, isPending } = data;
  const [isOpen, setIsOpen] = useState(false);
  const [bubbleDismissed, setBubbleDismissed] = useState(isBubbleDismissed);
  const [bubbleHiddenByOpen, setBubbleHiddenByOpen] = useState(false);
  const [notifHiddenByOpen, setNotifHiddenByOpen] = useState(false);
  const bubbleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const notifTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 플레이어의 안내에서도 같은 새로고침을 누를 수 있게 한다
  useEffect(() => {
    publishPageRefresh({
      isPending,
      isError: data.isError,
      refreshTime: data.refreshTime,
      hasCourses: data.seen.trackedIds.length > 0,
      run: data.handleRefresh,
    });
  });
  useEffect(() => () => publishPageRefresh(null), []);

  const toggleOpen = () => {
    setIsOpen((prev) => {
      if (!prev) {
        setBubbleHiddenByOpen(true);
        setNotifHiddenByOpen(true);
        if (bubbleTimerRef.current) {
          clearTimeout(bubbleTimerRef.current);
          bubbleTimerRef.current = null;
        }
        if (notifTimerRef.current) {
          clearTimeout(notifTimerRef.current);
          notifTimerRef.current = null;
        }
      } else {
        bubbleTimerRef.current = setTimeout(() => {
          setBubbleHiddenByOpen(false);
          bubbleTimerRef.current = null;
        }, 500);
        notifTimerRef.current = setTimeout(() => {
          setNotifHiddenByOpen(false);
          notifTimerRef.current = null;
        }, 500);
      }
      return !prev;
    });
  };
  const handleToggleOpen = (e: React.MouseEvent) => {
    toggleOpen();
    e.preventDefault();
  };

  // 대시보드를 닫은 뒤 알림의 '보기'를 눌러도 목록이 보이게 한다
  const { skippedViews } = data;
  useEffect(() => {
    if (skippedViews > 0 && !isOpen) toggleOpen();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skippedViews]);

  useEffect(() => {
    return () => {
      if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
      if (notifTimerRef.current) clearTimeout(notifTimerRef.current);
    };
  }, []);

  const handleDismissBubble = () => {
    setBubbleDismissed(true);
    localStorage.setItem(BUBBLE_DISMISS_KEY, Date.now().toString());
  };

  // 새 디자인은 말풍선 대신 버튼의 배지로 알린다
  const showBubble = design === 'classic' && !isOpen && !bubbleDismissed && !bubbleHiddenByOpen && !isPending;

  // 설정을 읽기 전에는 어느 쪽 알림도 그리지 않는다
  const NoticeList = design === 'new' ? Notices : design === 'classic' ? NotificationBubble : null;
  const shownNotices = design === 'new' && isOpen ? noticesBesideList(newData) : notifications;
  // 새 디자인은 비어도 그려 둔다 (Notices)
  const notices = NoticeList && (design === 'new' || shownNotices.length > 0) && (
    <NoticeList notifications={shownNotices} onDismiss={dismissNotification} />
  );
  // 새 디자인의 다운로드 막대는 목록을 가리지 않도록 알림과 같은 자리에 띄운다
  const downloadBar = design === 'new' && data.download.activeUrl !== null && (
    <div className="min-w-[200px] whitespace-nowrap">
      <DownloadToast {...data.download} />
    </div>
  );
  const noticeList = downloadBar ? (
    <div className="flex flex-col items-end gap-[6px]">
      {notices}
      {downloadBar}
    </div>
  ) : (
    notices
  );

  const bubbles = isOpen && noticeList && (
    <div
      className={
        design === 'new'
          ? 'absolute bottom-full left-0 right-0 mb-2 flex flex-col items-end'
          : 'absolute bottom-full left-0 right-0 mb-2 flex flex-col gap-2'
      }
    >
      {noticeList}
    </div>
  );

  return (
    <>
      <Popover open={isOpen}>
        <StickyPopoverTrigger offset={design === 'new' ? 24 : 20}>
          {!isOpen && (
            <div
              className={
                design === 'new'
                  ? 'absolute bottom-full right-0 mb-[16px] w-max'
                  : 'absolute bottom-full right-0 mb-2 flex flex-col items-end gap-2'
              }
            >
              {!notifHiddenByOpen && noticeList}
              {!notifHiddenByOpen && design === 'new' && !downloadBar && <AutoRefreshOff data={newData} />}
              {showBubble && (
                <InfoBubble taskCount={taskCount} remainingTime={remainingTime} onDismiss={handleDismissBubble} />
              )}
            </div>
          )}
          {design === 'classic' && (
            <PopoverTrigger asChild className="transition-all duration-1000 justify-self-end">
              <img
                src={isOpen ? exit : icon}
                onClick={handleToggleOpen}
                draggable={false}
                className="rounded-2xl w-32 h-32 shadow-2xl shadow-zinc-900 cursor-pointer"
                alt={isOpen ? 'Close' : 'Open'}
              />
            </PopoverTrigger>
          )}
          {design === 'new' && (
            <PopoverTrigger asChild>
              <NewTrigger data={newData} isOpen={isOpen} onClick={handleToggleOpen} />
            </PopoverTrigger>
          )}
          {place === 'side' && !panelOpen && (
            <div className="absolute bottom-0 right-0 w-max">
              <AutoRefreshOff data={newData} />
            </div>
          )}
          {place === 'side' && (
            // 패널이 열려 있으면 패널에 뜬다. 닫을 때 지난 알림이 나오지 않게, 지우지 않고 숨겨 사라지는 시간을 흘려보낸다
            <div className={`absolute bottom-0 right-0 w-max ${panelOpen ? 'hidden' : ''}`}>
              <Notices notifications={notifications} onDismiss={dismissNotification} />
            </div>
          )}
        </StickyPopoverTrigger>
        {/* 설정을 읽기 전에는 그리지 않는다. 다른 디자인이 잠깐 비치는 것을 막는다 */}
        {design === 'classic' && <ClassicDashboard data={data} bubbles={bubbles} />}
        {design === 'new' && <NewPopover data={newData} bubbles={bubbles} />}
      </Popover>
    </>
  );
}
