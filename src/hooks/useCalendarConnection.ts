import { useCallback, useEffect, useRef, useState } from 'react';

import { useCalendarDelete } from '@/hooks/useCalendarDelete';
import type { Notifications } from '@/hooks/useNotifications';
import {
  addCalendarEventsBatch,
  CALENDAR_LINK,
  convertCalendarEventsToGoogleEvents,
  getCalendarEvents,
  getOAuthToken,
  removeCachedAuthToken,
} from '@/lib/calendarUtils';
import { logger } from '@/lib/logger';
import { planCalendarSync } from '@/lib/planCalendarSync';
import { dueDateItemToEvent, vodGroupsToEvents } from '@/lib/transformCalendarEvents';
import type { Assign, Quiz, Vod } from '@/types';

const OPEN_CALENDAR = {
  labelKey: 'calendar.open',
  onClick: () => void window.open(CALENDAR_LINK, '_blank', 'noopener'),
};

/** 기한이 없어 동기화에서 빠지는 할 일. onView 는 새 디자인에만 있다 */
interface SkippedTasks {
  count: number;
  onView?: () => void;
}

/** Google Calendar 로그인·로그아웃·동기화 */
export function useCalendarConnection(
  notifications: Notifications,
  visibleVods: Vod[],
  visibleAssigns: Assign[],
  visibleQuizzes: Quiz[],
  skipped: SkippedTasks = { count: 0 }
) {
  const { pushNotification, dismissNotification, updateNotification } = notifications;
  const [calendarToken, setCalendarToken] = useState<string | null>(null);
  const tokenExpiredNotifRef = useRef<string | null>(null);
  const syncingRef = useRef(false);
  const loginAttemptRef = useRef(0);
  const loginFailedNotifRef = useRef<string | null>(null);

  const isCalendarConnected = calendarToken !== null;

  const login = useCallback(
    async function login() {
      const attempt = ++loginAttemptRef.current;
      if (loginFailedNotifRef.current) dismissNotification(loginFailedNotifRef.current);
      loginFailedNotifRef.current = null;

      const token = await getOAuthToken(true);
      if (token) {
        setCalendarToken(token);
        chrome.storage.local.set({ calendarLoggedIn: true });
        pushNotification({ type: 'success', messageKey: 'calendar.loginSuccess', autoDismiss: true });
      } else if (attempt === loginAttemptRef.current) {
        // 다시 눌러 새 로그인 창이 떠 있으면 앞 창의 실패는 알리지 않는다
        loginFailedNotifRef.current = pushNotification({
          type: 'error',
          messageKey: 'calendar.loginFailed',
          autoDismiss: true,
          retry: () => void login(),
        });
      }
    },
    [pushNotification, dismissNotification]
  );

  const showTokenExpiredNotif = useCallback(() => {
    if (tokenExpiredNotifRef.current) return;
    const id = pushNotification({
      type: 'warning',
      messageKey: 'calendar.tokenExpired',
      action: {
        labelKey: 'calendar.tokenExpiredAction',
        onClick: () => void login(),
      },
    });
    tokenExpiredNotifRef.current = id;
  }, [pushNotification, login]);

  const clearTokenExpiredNotif = useCallback(() => {
    if (tokenExpiredNotifRef.current) {
      dismissNotification(tokenExpiredNotifRef.current);
      tokenExpiredNotifRef.current = null;
    }
  }, [dismissNotification]);

  const handleTokenExpired = useCallback(async () => {
    if (calendarToken) {
      await removeCachedAuthToken(calendarToken);
    }
    setCalendarToken(null);
    showTokenExpiredNotif();
  }, [calendarToken, showTokenExpiredNotif]);

  // 로그인 성공 시 만료 알림 제거
  useEffect(() => {
    if (calendarToken) {
      clearTokenExpiredNotif();
    }
  }, [calendarToken, clearTokenExpiredNotif]);

  useEffect(() => {
    if (import.meta.env.VITE_MOCK) {
      // mock 빌드 전용: 시작할 때 캘린더 토큰 만료 상태를 재현한다. (calendarToken 은 초기값이 이미 null)
      removeCachedAuthToken('').catch(() => {});
      showTokenExpiredNotif();
    } else {
      // 이전에 로그인한 적이 있는 사용자만 자동 토큰 가져오기
      chrome.storage.local.get('calendarLoggedIn', (result) => {
        if (!result.calendarLoggedIn) return;
        getOAuthToken(false).then((token) => {
          if (token) setCalendarToken(token);
        });
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCalendarLogin = () => login();

  const handleCalendarLogout = async () => {
    if (calendarToken) {
      try {
        await removeCachedAuthToken(calendarToken);
      } catch (e) {
        logger.calendar.warn('removeCachedAuthToken failed:', e);
      }
    }
    setCalendarToken(null);
    chrome.storage.local.remove('calendarLoggedIn');
  };

  const syncEvents = async (token: string) => {
    const syncId = pushNotification({ type: 'loading', messageKey: 'calendar.syncing' });

    const calendarEvents = [
      ...vodGroupsToEvents(visibleVods),
      ...visibleAssigns.map((a) => dueDateItemToEvent(a, 'assign')),
      ...visibleQuizzes.map((q) => dueDateItemToEvent(q, 'quiz')),
    ];

    const { events: existingEvents, tokenExpired: fetchExpired, failed: fetchFailed } = await getCalendarEvents(token);
    if (fetchExpired) {
      dismissNotification(syncId);
      await handleTokenExpired();
      return;
    }

    const newEventsData = convertCalendarEventsToGoogleEvents(calendarEvents);

    // 이미 있는 일정을 모르면 중복으로 추가하게 되므로 아무것도 추가하지 않는다
    if (fetchFailed && newEventsData.length > 0) {
      updateNotification(syncId, {
        type: 'error',
        messageKey: 'calendar.syncFailed',
        messageParams: { failed: newEventsData.length },
        autoDismiss: true,
      });
      return;
    }

    const { adds, moves } = planCalendarSync(newEventsData, existingEvents);
    const result = await addCalendarEventsBatch(adds, token, moves);

    if (result.tokenExpired) {
      dismissNotification(syncId);
      await handleTokenExpired();
      return;
    }

    if (skipped.count > 0) {
      const { onView } = skipped;
      const skippedId = pushNotification({
        type: 'warning',
        messageKey: 'calendar.undatedSkipped',
        messageParams: { count: skipped.count },
        action: onView && {
          labelKey: 'calendar.viewSkipped',
          onClick: () => {
            dismissNotification(skippedId);
            onView();
          },
        },
        autoDismiss: true,
      });
    }

    if (result.failed === 0 && result.added === 0) {
      updateNotification(syncId, {
        type: 'success',
        messageKey: 'calendar.syncNoNew',
        action: OPEN_CALENDAR,
        autoDismiss: true,
      });
    } else if (result.failed === 0) {
      updateNotification(syncId, {
        type: 'success',
        messageKey: 'calendar.syncSuccess',
        messageParams: { count: result.added },
        action: OPEN_CALENDAR,
        autoDismiss: true,
      });
    } else if (result.added === 0) {
      updateNotification(syncId, {
        type: 'error',
        messageKey: 'calendar.syncFailed',
        messageParams: { failed: result.failed },
        autoDismiss: true,
      });
    } else {
      updateNotification(syncId, {
        type: 'warning',
        messageKey: 'calendar.syncPartial',
        messageParams: { added: result.added, failed: result.failed },
        action: OPEN_CALENDAR,
        autoDismiss: true,
      });
    }
  };

  // 겹쳐 실행되면 서로가 추가한 일정을 모른 채 같은 일정을 두 번 추가한다
  const handleCalendarSync = async () => {
    if (!calendarToken || syncingRef.current) return;
    syncingRef.current = true;
    try {
      await syncEvents(calendarToken);
    } finally {
      syncingRef.current = false;
    }
  };

  const cleanup = useCalendarDelete(notifications, calendarToken, handleTokenExpired);

  return { isCalendarConnected, handleCalendarLogin, handleCalendarLogout, handleCalendarSync, cleanup };
}
