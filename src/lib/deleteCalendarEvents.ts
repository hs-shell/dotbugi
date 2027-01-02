import { BATCH_CONCURRENCY, PRIMARY_EVENTS_URL, runBatch } from '@/lib/calendarUtils';
import { logger } from '@/lib/logger';

export type CalendarDeleteResult = {
  deleted: number;
  failed: number;
  tokenExpired: boolean;
};

// 이미 지워진 일정은 지운 것으로 센다
const GONE_STATUSES = [404, 410];

/** 주어진 id 만 지운다. 동시성·간격·1회 재시도는 동기화와 같다 */
export async function deleteCalendarEvents(ids: string[], token: string): Promise<CalendarDeleteResult> {
  let tokenExpired = false;

  const deleteOne = async (id: string): Promise<boolean> => {
    // 만료를 확인한 뒤에는 같은 토큰으로 더 보내지 않는다
    if (tokenExpired) return false;
    try {
      const response = await fetch(`${PRIMARY_EVENTS_URL}/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok || GONE_STATUSES.includes(response.status)) return true;
      if (response.status === 401) tokenExpired = true;
      else logger.calendar.error('이벤트 삭제 실패:', response.status);
    } catch (error) {
      logger.calendar.error('캘린더 이벤트 삭제 오류:', error);
    }
    return false;
  };

  const first = await runBatch(ids, deleteOne, BATCH_CONCURRENCY);
  const failed = ids.filter((_, i) => !first[i]);
  const retried = tokenExpired ? [] : await runBatch(failed, deleteOne, BATCH_CONCURRENCY);
  const deleted = ids.length - failed.length + retried.filter(Boolean).length;

  return { deleted, failed: ids.length - deleted, tokenExpired };
}
