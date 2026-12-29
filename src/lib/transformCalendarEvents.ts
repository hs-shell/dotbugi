import { startOfDay } from 'date-fns';
import { Vod } from '@/types';
import { removeSquareBrackets } from '@/lib/utils';
import { parseDate } from '@/lib/dateUtils';
import { makeVodGroupKey } from '@/lib/generateKey';

export type CalendarEvent = {
  id: string;
  type: 'vod' | 'assign' | 'quiz';
  title: string;
  subject: string;
  start: Date | null;
  end: Date | null;
  /** 이전 버전이 같은 할 일을 넣었던 시각들. 그때 넣은 일정을 옮기거나 지울 때 알아보는 데 쓴다 */
  older?: { start: Date; end: Date }[];
};

export function vodGroupsToEvents(vods: Vod[]): CalendarEvent[] {
  const grouped: Record<string, Vod[]> = {};
  for (const vod of vods) {
    const key = makeVodGroupKey(vod.courseId, vod.subject, vod.range);
    (grouped[key] ??= []).push(vod);
  }

  return Object.entries(grouped).map(([key, items]) => {
    const range = items[0].range;
    const [startStr, endStr] = range ? range.split(' ~ ') : [null, null];
    return {
      id: key,
      type: 'vod' as const,
      start: startStr ? parseDate(startStr) : null,
      end: endStr ? parseDate(endStr) : null,
      title: removeSquareBrackets(items[0].courseTitle),
      subject: removeSquareBrackets(items[0].subject),
    };
  });
}

export function dueDateItemToEvent(
  item: { courseId: string; courseTitle: string; title: string; dueDate: string | null },
  type: 'assign' | 'quiz'
): CalendarEvent {
  const deadline = item.dueDate ? new Date(item.dueDate) : null;
  // 이전 버전은 마감 시각을 버리고 그날 0시에 넣었다
  const midnight = deadline ? startOfDay(deadline) : null;
  return {
    id: item.courseId + item.title + item.dueDate,
    type,
    start: deadline,
    end: deadline,
    older: midnight ? [{ start: midnight, end: midnight }] : undefined,
    title: removeSquareBrackets(item.courseTitle),
    subject: removeSquareBrackets(item.title),
  };
}
