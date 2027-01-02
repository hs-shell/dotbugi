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

  const events = Object.entries(grouped).map(([key, items]) => {
    const range = items[0].range;
    const [startStr, endStr] = range ? range.split(' ~ ') : [null, null];
    const start = startStr ? parseDate(startStr) : null;
    const end = endStr ? parseDate(endStr) : null;
    // 열람 기간이 온전한 강의만 마감 시각에 넣는다
    const closing = start && end ? end : null;
    const event: CalendarEvent = {
      id: key,
      type: 'vod',
      start: closing,
      end: closing,
      // 이전 버전은 열람 기간 전체를 막대로 넣었다
      older: start && end ? [{ start, end }] : undefined,
      title: removeSquareBrackets(items[0].courseTitle),
      subject: removeSquareBrackets(items[0].subject),
    };
    return { courseId: items[0].courseId, event };
  });
  return mergeSameClosing(events);
}

/** 여는 시각만 다른 묶음은 캘린더에서 똑같이 보이므로 하나만 둔다. 이전 막대를 찾을 수 있게 기간은 모두 남긴다 */
function mergeSameClosing(events: { courseId: string; event: CalendarEvent }[]): CalendarEvent[] {
  const merged = new Map<string, CalendarEvent>();
  for (const { courseId, event } of events) {
    const key = event.end ? JSON.stringify([courseId, event.subject, event.end.getTime()]) : event.id;
    const same = merged.get(key);
    if (same) same.older = [...(same.older ?? []), ...(event.older ?? [])];
    else merged.set(key, event);
  }
  return [...merged.values()];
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
