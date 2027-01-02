import { useCallback, useRef, useState } from 'react';

import type { Notifications } from '@/hooks/useNotifications';
import { deleteCalendarEvents } from '@/lib/deleteCalendarEvents';
import { findDotbugiEvents, type ListedEvent } from '@/lib/findDotbugiEvents';
import { logger } from '@/lib/logger';
import { loadStoredCalendarEvents } from '@/lib/storedCalendarEvents';

export interface DeletableEvents {
  marked: ListedEvent[];
  older: ListedEvent[];
}

// 다른 계정으로 다시 로그인했을 때 앞 계정의 결과를 보여주지 않게 토큰과 함께 둔다. events 가 null 이면 실패
type Found = { token: string; events: DeletableEvents | null };

/** 돋부기가 추가한 일정 찾기·삭제. 설정 화면을 닫아도 삭제가 이어지도록 화면 밖에 둔다 */
export function useCalendarDelete(
  { pushNotification, dismissNotification, updateNotification }: Notifications,
  token: string | null,
  onTokenExpired: () => Promise<void>
) {
  const [found, setFound] = useState<Found | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const latestSearchRef = useRef(0);
  const deletingRef = useRef(false);

  const search = useCallback(async () => {
    const searchId = ++latestSearchRef.current;
    setFound(null);
    if (!token) return;
    try {
      const result = await findDotbugiEvents(token, await loadStoredCalendarEvents());
      if (searchId !== latestSearchRef.current) return;
      if (result.tokenExpired) await onTokenExpired();
      else setFound({ token, events: { marked: result.marked, older: result.older } });
    } catch (error) {
      logger.calendar.error('삭제할 일정 확인 실패:', error);
      if (searchId === latestSearchRef.current) setFound({ token, events: null });
    }
  }, [token, onTokenExpired]);

  /** 확인 화면에서 고른 id 만 지운다. 이미 지우는 중이면 false */
  const remove = async (ids: string[]) => {
    if (deletingRef.current || !token || ids.length === 0) return false;
    deletingRef.current = true;
    setIsDeleting(true);
    const noticeId = pushNotification({ type: 'loading', messageKey: 'calendar.deleting' });

    const { deleted, failed, tokenExpired } = await deleteCalendarEvents(ids, token);
    if (tokenExpired) {
      dismissNotification(noticeId);
      await onTokenExpired();
    } else if (failed === 0) {
      updateNotification(noticeId, {
        type: 'success',
        messageKey: 'calendar.deleteSuccess',
        messageParams: { count: deleted },
        autoDismiss: true,
      });
    } else {
      updateNotification(noticeId, {
        type: deleted === 0 ? 'error' : 'warning',
        messageKey: 'calendar.deletePartial',
        messageParams: { failed, total: ids.length },
        autoDismiss: true,
      });
    }

    // 지우기 전에 찾은 개수는 다시 찾을 때까지 보여주지 않는다
    setFound(null);
    deletingRef.current = false;
    setIsDeleting(false);
    return true;
  };

  const current = found && found.token === token ? found : null;

  return {
    events: current?.events ?? null,
    searchFailed: current !== null && current.events === null,
    isDeleting,
    search,
    remove,
  };
}

export type CalendarDelete = ReturnType<typeof useCalendarDelete>;
