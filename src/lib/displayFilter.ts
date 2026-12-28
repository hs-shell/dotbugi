import { isCurrentDateByDate, isCurrentDateInRange } from '@/lib/dateRange';
import type { Vod } from '@/types';

const skipDateFilter = !!import.meta.env.VITE_MOCK_SKIP_DATE_FILTER;

export function filterVodsForDisplay(vods: Vod[]): Vod[] {
  // 열람 기간이 없는 강의도 남긴다. 보일지는 화면(useDashboard)에서 설정에 따라 정한다
  return skipDateFilter ? vods : vods.filter((v) => v.range === null || isCurrentDateInRange(v.range));
}

export function filterItemsForDisplay<T extends { dueDate: string | null }>(items: T[]): T[] {
  return skipDateFilter ? items : items.filter((item) => item.dueDate === null || isCurrentDateByDate(item.dueDate));
}
