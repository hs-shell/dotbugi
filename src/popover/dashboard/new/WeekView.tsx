import type { TFunction } from 'i18next';
import { addDays } from 'date-fns';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import type { Task } from '@/lib/dashboardTasks';
import { dayOffset, WEEK_DAYS } from '@/lib/dueStatus';
import { filterTasks, searchTasks, type TaskFilter } from '@/lib/taskFilters';
import {
  buildWeekRows,
  countWeeks,
  groupByWeek,
  isPicked,
  NO_PICK,
  togglePick,
  type WeekKey,
  type WeekPick,
} from '@/lib/weekTable';

import LoadStatus from './LoadStatus';
import { WeekSkeleton } from './Skeleton';
import TaskRow, { type TaskRowActions } from './TaskRow';
import { useWeekScroll } from './useWeekScroll';
import WeekGrid from './WeekGrid';

interface WeekViewProps {
  tasks: Task[];
  now: Date;
  filter: TaskFilter;
  query: string;
  /** 보여 줄 것이 없는 채로 불러오는 중 */
  isLoading: boolean;
  /** 불러오는 동안 스켈레톤 위에 둘 진행 상황 */
  refreshLine?: ReactNode;
  /** 아직 불러온 적이 없을 때 목록 대신 보일 것 */
  notLoaded?: ReactNode;
  isError: boolean;
  row: TaskRowActions;
  inSidePanel?: boolean;
}

const shortDate = (date: Date) => `${date.getMonth() + 1}/${date.getDate()}`;

function sectionTitle(key: WeekKey, now: Date, t: TFunction<'dashboard'>): string {
  if (key === 'later') return t('week.later');
  if (typeof key !== 'number') return t(`group.${key}`);
  if (key === 0) return t('week.thisWeek');
  const first = addDays(now, key * WEEK_DAYS);
  const name = key === 1 ? t('week.nextWeek') : t('week.weeksLater', { count: key });
  return `${name} (${shortDate(first)} – ${shortDate(addDays(first, WEEK_DAYS - 1))})`;
}

export default function WeekView(props: WeekViewProps) {
  const { tasks, now, filter, query, isLoading, isError, row, inSidePanel = false } = props;
  const { t } = useTranslation('dashboard');
  const [pick, setPick] = useState<WeekPick>(NO_PICK);
  const weeks = countWeeks(tasks, now);
  const {
    tableRef,
    listRef,
    position,
    isTableWide,
    setIsTableWide,
    goToWeek,
    goToTask,
    onUserScroll,
    onTableScroll,
    onListScroll,
  } = useWeekScroll(weeks);
  if (isLoading)
    return (
      <>
        {props.refreshLine}
        <WeekSkeleton />
      </>
    );
  if (props.notLoaded) return props.notLoaded;
  if (isError) return <LoadStatus isPending={false} />;

  const shown = searchTasks(filterTasks(tasks, filter), query);
  const courses = [...new Set(tasks.map((task) => task.courseTitle))].sort((a, b) => a.localeCompare(b));
  const searching = query.trim() !== '';
  // 검색 중에는 결과가 바로 보이도록 빈 주를 뺀다
  const sections = groupByWeek(shown, now, weeks).filter((section) => !searching || section.tasks.length > 0);
  const ordered = sections.flatMap((section) => section.tasks);
  // 마지막 주부터는 한 덩어리로 묶어 목록 높이만큼 둔다. 할 일이 적어도 그 주가 맨 위까지 올라온다
  const lastWeek = sections.findIndex((section) => section.key === weeks - 1);
  const split = lastWeek === -1 ? sections.length : lastWeek;

  const choose = (next: WeekPick, firstDay: number) => {
    const picked = togglePick(pick, next);
    setPick(picked);
    setIsTableWide(false);
    const found = ordered.filter((task) => isPicked(task, picked, now));
    // 과목만 고르면 보고 있던 주부터 찾는다
    const task = found.find((item) => (dayOffset(item, now) ?? -1) >= firstDay) ?? found[0];
    if (!task) return;
    const week = Math.floor(Math.max(0, dayOffset(task, now) ?? 0) / WEEK_DAYS);
    goToTask(ordered.indexOf(task), Math.min(weeks - 1, week));
  };

  const renderSection = ({ key, tasks: items }: (typeof sections)[number]) => (
    <section key={key} data-week={typeof key === 'number' ? key : undefined}>
      <h2 className="sticky top-0 z-[1] m-0 h-[36px] bg-white px-[16px] pt-[8px] text-[14px] font-bold">
        {sectionTitle(key, now, t)}
      </h2>
      {items.map((task) => (
        <div
          key={task.id}
          data-index={ordered.indexOf(task)}
          className={isPicked(task, pick, now) ? 'bg-[#efe9e0]' : ''}
        >
          <TaskRow task={task} now={now} week {...row} />
        </div>
      ))}
      {items.length === 0 && <p className="m-0 px-[16px] py-[8px] text-[#625a52]">{t('week.nothingDue')}</p>}
    </section>
  );

  return (
    <>
      <WeekGrid
        rows={buildWeekRows(shown, courses, now, weeks)}
        weeks={weeks}
        now={now}
        pick={pick}
        onPick={choose}
        onGoToWeek={(week) => {
          setPick(NO_PICK);
          goToWeek(week);
        }}
        scrollRef={tableRef}
        position={position}
        isWide={inSidePanel || isTableWide}
        onWiden={() => setIsTableWide(true)}
        onUserScroll={() => onUserScroll('table')}
        onScroll={onTableScroll}
      />
      <main
        ref={listRef}
        onClick={() => setIsTableWide(false)}
        onScroll={onListScroll}
        onWheel={() => onUserScroll('list')}
        onPointerDown={() => onUserScroll('list')}
        onTouchMove={() => onUserScroll('list')}
        onKeyDown={() => onUserScroll('list')}
        className="relative min-h-[92px] flex-1 overflow-y-auto"
      >
        {sections.slice(0, split).map(renderSection)}
        {split < sections.length && <div className="min-h-full">{sections.slice(split).map(renderSection)}</div>}
        {sections.length === 0 && <p className="m-0 px-[16px] py-[8px] text-[#625a52]">{t('list.noMatch')}</p>}
      </main>
    </>
  );
}
