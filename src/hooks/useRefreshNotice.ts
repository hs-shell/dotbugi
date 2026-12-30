import { useEffect, useRef } from 'react';

import type { useCourseData } from '@/hooks/useCourseData';
import type { Notifications } from '@/hooks/useNotifications';
import { removeAutoRefreshBanner, renderAutoRefreshBanner } from '@/lib/autoRefreshBanner';

/** 새로고침 상태를 알림 말풍선과 자동 새로고침 배너에 반영한다 */
export function useRefreshNotice(
  courseData: ReturnType<typeof useCourseData>,
  { pushNotification, dismissNotification, updateNotification }: Notifications,
  pageBanner: boolean
) {
  const { autoRefresh, refreshTime, isPending, isError, refreshCourseData } = courseData;

  // 자동 새로고침이 꺼져 있으면 페이지 상단에 배너를 계속 띄운다
  useEffect(() => {
    if (!pageBanner) return;
    if (autoRefresh) {
      removeAutoRefreshBanner();
      return;
    }
    renderAutoRefreshBanner(refreshTime, isPending ? 'loading' : isError ? 'error' : 'idle', () => refreshCourseData());
  }, [pageBanner, autoRefresh, refreshTime, isPending, isError, refreshCourseData]);

  // 새로고침 시작/완료 시 NotificationBubble 표시
  const refreshNotifRef = useRef<string | null>(null);
  const prevIsPendingRef = useRef(false);
  const refreshTimeAtStartRef = useRef<number | null>(null);
  useEffect(() => {
    if (isPending && !prevIsPendingRef.current) {
      if (refreshNotifRef.current) dismissNotification(refreshNotifRef.current);
      refreshNotifRef.current = pushNotification({ type: 'loading', messageKey: 'refreshing' });
      refreshTimeAtStartRef.current = refreshTime;
    } else if (!isPending && prevIsPendingRef.current && refreshNotifRef.current) {
      if (isError) {
        updateNotification(refreshNotifRef.current, {
          type: 'error',
          messageKey: 'autoRefresh.banner.error',
          autoDismiss: true,
          retry: () => refreshCourseData(),
        });
      } else if (refreshTime !== refreshTimeAtStartRef.current) {
        updateNotification(refreshNotifRef.current, {
          type: 'success',
          messageKey: 'refreshSuccess',
          autoDismiss: true,
        });
      } else {
        // 페이지 이동으로 중단되면 오류도 새 새로고침 시각도 없다. 성공으로 알리지 않고 알림만 치운다
        dismissNotification(refreshNotifRef.current);
      }
      // 남아 있는 실패 알림은 다음 새로고침이 시작할 때 치운다
      if (!isError) refreshNotifRef.current = null;
    }
    prevIsPendingRef.current = isPending;
  }, [isPending, isError, refreshTime, refreshCourseData, pushNotification, dismissNotification, updateNotification]);
}
