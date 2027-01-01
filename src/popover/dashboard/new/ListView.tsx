import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import type { Task, TaskKind } from '@/lib/dashboardTasks';
import { countByKind, filterTasks, isDoneOnly, searchTasks, type TaskFilter } from '@/lib/taskFilters';
import { groupByDeadline } from '@/lib/taskGroups';

import AllDone from './AllDone';
import Announcements from './Announcements';
import DoneSheet from './DoneSheet';
import DoneToggle from './DoneToggle';
import KindTabs from './KindTabs';
import LoadStatus from './LoadStatus';
import TaskRow, { type TaskRowActions } from './TaskRow';
import { groupHeading } from './taskText';
import UndatedLine from './UndatedLine';

interface ListViewProps {
  tasks: Task[];
  now: Date;
  filter: TaskFilter;
  query: string;
  kind: TaskKind | 'all';
  onKindChange: (kind: TaskKind | 'all') => void;
  /** 보여 줄 것이 없는 채로 불러오는 중 */
  isLoading: boolean;
  /** 불러오는 동안 스켈레톤 위에 둘 진행 상황 */
  refreshLine?: ReactNode;
  /** 아직 불러온 적이 없을 때 목록 대신 보일 것 */
  notLoaded?: ReactNode;
  isError: boolean;
  row: TaskRowActions;
  /** 공지를 보일 과목 */
  courseIds: string[];
  /** 기한 없는 강의 줄 (설정과 상관없이 센다) */
  undated: { tasks: Task[]; show: boolean; toggle: () => void };
  inSidePanel: boolean;
  /** 기한 없는 할 일을 잠깐 칠한다 */
  highlightUndated?: boolean;
}

export default function ListView(props: ListViewProps) {
  const { tasks, now, filter, query, kind, onKindChange, isLoading, isError, row, courseIds, undated, inSidePanel } =
    props;
  const { t, i18n } = useTranslation('dashboard');
  const [sheetOpen, setSheetOpen] = useState(false);

  const shown = searchTasks(filterTasks(tasks, filter), query).filter((task) => kind === 'all' || task.kind === kind);
  const groups = groupByDeadline(
    shown.filter((task) => !task.done),
    now
  );
  const done = shown.filter((task) => task.done);
  const doneOnly = isDoneOnly(filter);
  const allDone = !doneOnly && tasks.every((task) => task.done);
  const noMatch = !allDone && groups.length === 0 && !(doneOnly && done.length > 0);
  const ready = !isLoading && !isError && !props.notLoaded;
  const hasSheet = ready && !doneOnly && done.length > 0;
  // 미완료만 센다. '완료'나 '기한 있음'만 고르면 남는 것이 없어 줄이 사라진다
  const undatedCount =
    kind === 'all' || kind === 'vod'
      ? searchTasks(filterTasks(undated.tasks, filter), query).filter((task) => !task.done).length
      : 0;

  return (
    <>
      <KindTabs active={kind} counts={isLoading ? null : countByKind(tasks, filter)} onSelect={onKindChange} />
      {isLoading && props.refreshLine && <div className="pt-[8px]">{props.refreshLine}</div>}
      {!ready ? (
        props.notLoaded || <LoadStatus isPending={isLoading} />
      ) : (
        <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          {query.trim() === '' && <Announcements courseIds={courseIds} now={now} />}
          {groups.map((group) => {
            const heading = groupHeading(group.key, now, i18n.language, t);
            return (
              <section key={group.key} className="shrink-0 pt-[14px]">
                <h2 className="m-0 flex items-baseline gap-[8px] px-[16px] pb-[4px] text-[13px] font-bold">
                  <span>{heading.title}</span>
                  <span className="text-[12px] font-normal text-[#625a52]">{heading.date}</span>
                </h2>
                <div className={props.highlightUndated && group.key === 'undated' ? 'dotbugi-found' : ''}>
                  {group.tasks.map((task) => (
                    <TaskRow key={task.id} task={task} now={now} {...row} />
                  ))}
                </div>
              </section>
            );
          })}
          {noMatch && <p className="m-0 px-[16px] py-[32px] text-[#625a52]">{t('list.noMatch')}</p>}
          {allDone && <AllDone inSidePanel={inSidePanel} />}
          {doneOnly && (
            <div className="py-[8px]">
              {done.map((task) => (
                <TaskRow key={task.id} task={task} now={now} {...row} />
              ))}
            </div>
          )}
          {undatedCount > 0 && <UndatedLine count={undatedCount} show={undated.show} onToggle={undated.toggle} />}
        </main>
      )}
      {hasSheet && !sheetOpen && <DoneToggle count={done.length} open={false} onClick={() => setSheetOpen(true)} />}
      {hasSheet && sheetOpen && <DoneSheet tasks={done} now={now} row={row} onClose={() => setSheetOpen(false)} />}
    </>
  );
}
