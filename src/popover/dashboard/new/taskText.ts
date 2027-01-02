import type { TFunction } from 'i18next';
import { addDays } from 'date-fns';

import type { Task } from '@/lib/dashboardTasks';
import { dayOffset, isExpired, isInWeek } from '@/lib/dueStatus';
import type { GroupKey } from '@/lib/taskGroups';

const MS_PER_MINUTE = 1000 * 60;
const MS_PER_HOUR = MS_PER_MINUTE * 60;
const MS_PER_DAY = MS_PER_HOUR * 24;

const pad = (value: number) => String(value).padStart(2, '0');

export const formatLongDate = (date: Date, language: string) =>
  new Intl.DateTimeFormat(language, { month: 'long', day: 'numeric', weekday: 'long' }).format(date);

export const formatWeekday = (date: Date, language: string) =>
  new Intl.DateTimeFormat(language, { weekday: 'short' }).format(date);

/** 줄 왼쪽: 이번 주 마감은 시각, 그 밖은 날짜 */
export function timeLabel(task: Task, now: Date, t: TFunction): string {
  const { due } = task;
  if (!due) return t('dashboard:row.noTime');
  if (isInWeek(dayOffset(task, now))) return `${pad(due.getHours())}:${pad(due.getMinutes())}`;
  return `${due.getMonth() + 1}/${due.getDate()}`;
}

/** 줄 오른쪽: 완료 상태 또는 남은 시간 */
export function noteLabel(task: Task, now: Date, t: TFunction): string {
  if (task.done) return t(task.kind === 'vod' ? 'dashboard:row.attended' : 'dashboard:row.submitted');
  if (!task.due) return t('dashboard:row.undated');
  if (isExpired(task, now)) return t('dashboard:row.expired');
  const left = task.due.getTime() - now.getTime();
  if (left >= MS_PER_DAY) return t('dashboard:row.daysLeft', { count: Math.floor(left / MS_PER_DAY) });
  const hours = Math.floor(left / MS_PER_HOUR);
  const minutes = Math.floor((left % MS_PER_HOUR) / MS_PER_MINUTE);
  return hours > 0
    ? t('common:date.remainingHoursMinutes', { hours, minutes })
    : t('common:date.remainingMinutes', { minutes });
}

/** 오늘에서 며칠 뒤인지 부르는 말 */
export function relativeDay(offset: number, t: TFunction): string {
  if (offset === 0) return t('dashboard:group.today');
  if (offset === 1) return t('dashboard:group.tomorrow');
  if (offset === 2) return t('dashboard:group.dayAfter');
  return t('dashboard:group.inDays', { count: offset });
}

export function groupHeading(key: GroupKey, now: Date, language: string, t: TFunction) {
  if (typeof key !== 'number') return { title: t(`dashboard:group.${key}`), date: '' };
  return { title: relativeDay(key, t), date: formatLongDate(addDays(now, key), language) };
}
