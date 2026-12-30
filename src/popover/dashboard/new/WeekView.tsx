import { useTranslation } from 'react-i18next';

import type { Task } from '@/lib/dashboardTasks';
import { filterTasks, searchTasks, type TaskFilter } from '@/lib/taskFilters';
import { buildWeekRows, countOutOfWeek, NO_PICK, pickWeekTasks, togglePick, type WeekPick } from '@/lib/weekTable';

import LoadStatus from './LoadStatus';
import { WeekSkeleton } from './Skeleton';
import TaskRow, { type TaskRowActions } from './TaskRow';
import { relativeDay } from './taskText';
import WeekGrid from './WeekGrid';

interface WeekViewProps {
  tasks: Task[];
  now: Date;
  filter: TaskFilter;
  query: string;
  pick: WeekPick;
  onPickChange: (pick: WeekPick) => void;
  onShowList: () => void;
  /** 보여 줄 것이 없는 채로 불러오는 중 */
  isLoading: boolean;
  isError: boolean;
  row: TaskRowActions;
}

export default function WeekView(props: WeekViewProps) {
  const { tasks, now, filter, query, pick, onPickChange, onShowList, isLoading, isError, row } = props;
  const { t } = useTranslation('dashboard');
  if (isLoading) return <WeekSkeleton />;
  if (isError) return <LoadStatus isPending={false} />;

  const shown = searchTasks(filterTasks(tasks, filter), query);
  const courses = [...new Set(tasks.map((task) => task.courseTitle))].sort((a, b) => a.localeCompare(b));
  const searching = query.trim() !== '';
  // 검색 중에는 고른 곳과 상관없이 이번 주 전체에서 찾는다
  const picked = pickWeekTasks(shown, searching ? NO_PICK : pick, now);
  const rest = countOutOfWeek(shown, now);
  const restList = [
    rest.expired > 0 && t('week.restExpired', { count: rest.expired }),
    rest.later > 0 && t('week.restLater', { count: rest.later }),
    rest.undated > 0 && t('week.restUndated', { count: rest.undated }),
  ]
    .filter(Boolean)
    .join(', ');
  const heading = searching
    ? t('week.searchResults', { count: picked.length })
    : [pick.course, pick.day === null ? t('week.thisWeek') : t('week.dayDue', { day: relativeDay(pick.day, t) })]
        .filter(Boolean)
        .join(', ');

  return (
    <>
      <WeekGrid
        rows={buildWeekRows(shown, courses, now)}
        now={now}
        pick={pick}
        onPick={(next) => onPickChange(togglePick(pick, next))}
      />
      <main className="min-h-[112px] flex-1 overflow-y-auto">
        <div className="flex min-h-[40px] items-center justify-between gap-[8px] px-[16px] pt-[4px]">
          <h2 className="m-0 text-[14px] font-bold">{heading}</h2>
          {!searching && (pick.day !== null || pick.course !== null) && (
            <button
              type="button"
              onClick={() => onPickChange(NO_PICK)}
              className="h-[36px] shrink-0 cursor-pointer text-[13px] text-[#625a52] underline underline-offset-[3px]"
            >
              {t('week.wholeWeek')}
            </button>
          )}
        </div>
        {picked.map((task) => (
          <TaskRow key={task.id} task={task} now={now} week {...row} />
        ))}
        {picked.length === 0 && <p className="m-0 px-[16px] py-[8px] text-[#625a52]">{t('week.nothingDue')}</p>}
      </main>
      {restList && (
        <button
          type="button"
          onClick={onShowList}
          className="min-h-[44px] shrink-0 cursor-pointer border-t border-[#d8d2ca] px-[16px] text-left text-[13px] text-[#625a52]"
        >
          {t('week.rest', { list: restList })}
        </button>
      )}
    </>
  );
}
