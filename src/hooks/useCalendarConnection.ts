import { useCallback, useEffect, useRef, useState } from 'react';

import { useCalendarDelete } from '@/hooks/useCalendarDelete';
import type { Notifications } from '@/hooks/useNotifications';
import {
  addCalendarEventsBatch,
  convertCalendarEventsToGoogleEvents,
  getCalendarEvents,
  getOAuthToken,
  removeCachedAuthToken,
} from '@/lib/calendarUtils';
import { logger } from '@/lib/logger';
import { dueDateItemToEvent, vodGroupsToEvents } from '@/lib/transformCalendarEvents';
import type { Assign, Quiz, Vod } from '@/types';

/** Google Calendar 로그인·로그아웃·동기화 */
export function useCalendarConnection(
  notifications: Notifications,
  visibleVods: Vod[],
  visibleAssigns: Assign[],
  visibleQuizzes: Quiz[]
) {
  const { pushNotification, dismissNotification, updateNotification } = notifications;
  const [calendarToken, setCalendarToken] = useState<string | null>(null);
  const tokenExpiredNotifRef = useRef<string | null>(null);
  const syncingRef = useRef(false);

  const isCalendarConnected = calendarToken !== null;

  const showTokenExpiredNotif = useCallback(() => {
    if (tokenExpiredNotifRef.current) return;
    const id = pushNotification({
      type: 'warning',
      messageKey: 'calendar.tokenExpired',
      action: {
        labelKey: 'calendar.tokenExpiredAction',
        onClick: async () => {
          const token = await getOAuthToken(true);
          if (token) setCalendarToken(token);
        },
      },
    });
    tokenExpiredNotifRef.current = id;
  }, [pushNotification]);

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

  const handleCalendarLogin = async () => {
    const token = await getOAuthToken(true);
    if (token) {
      setCalendarToken(token);
      chrome.storage.local.set({ calendarLoggedIn: true });
    }
    return token;
  };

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

  const syncEvents = async () => {
    // 로그인 전에 동기화를 누르면(새 디자인) 로그인 상태까지 남긴다
    const token = calendarToken ?? (await handleCalendarLogin());
    if (!token) return;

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

    const eventKey = (event: {
      summary?: string;
      start: { dateTime?: string; date?: string };
      end: { dateTime?: string; date?: string };
    }) =>
      `${(event.summary || '').trim().toLowerCase()}|${new Date(event.start.dateTime || event.start.date || '').getTime()}|${new Date(event.end.dateTime || event.end.date || '').getTime()}`;

    const existingKeys = new Set(existingEvents.map(eventKey));
    const uniqueNewEvents = newEventsData.filter((e) => !existingKeys.has(eventKey(e)));

    if (uniqueNewEvents.length === 0) {
      updateNotification(syncId, { type: 'success', messageKey: 'calendar.syncNoNew', autoDismiss: true });
      return;
    }

    const result = await addCalendarEventsBatch(uniqueNewEvents, token);

    if (result.tokenExpired) {
      dismissNotification(syncId);
      await handleTokenExpired();
      return;
    }

    if (result.failed === 0) {
      updateNotification(syncId, {
        type: 'success',
        messageKey: 'calendar.syncSuccess',
        messageParams: { count: result.added },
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
        autoDismiss: true,
      });
    }
  };

  // 겹쳐 실행되면 서로가 추가한 일정을 모른 채 같은 일정을 두 번 추가한다
  const handleCalendarSync = async () => {
    if (syncingRef.current) return;
    syncingRef.current = true;
    try {
      await syncEvents();
    } finally {
      syncingRef.current = false;
    }
  };

  const cleanup = useCalendarDelete(notifications, calendarToken, handleTokenExpired);

  return { isCalendarConnected, handleCalendarLogin, handleCalendarLogout, handleCalendarSync, cleanup };
}
