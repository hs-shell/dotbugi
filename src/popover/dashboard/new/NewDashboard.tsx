import { useTranslation } from 'react-i18next';

import type { DashboardData } from '@/hooks/useDashboard';
import { useNewMarks } from '@/hooks/useNewMarks';
import { isStaleData } from '@/lib/cache';
import { toTasks } from '@/lib/dashboardTasks';
import { hasFilter, toggleOption } from '@/lib/taskFilters';

import ActiveFilters from './ActiveFilters';
import DownloadToast from './DownloadToast';
import FilterPanel from './FilterPanel';
import type { FilterOption } from './filterOptions';
import Header from './Header';
import ListView from './ListView';
import SettingsView from './SettingsView';
import UndoToast from './UndoToast';
import { useUndoableHide } from './useUndoableHide';
import type { ViewState } from './useViewState';
import WeekView from './WeekView';

interface NewDashboardProps {
  data: DashboardData;
  view: ViewState;
  /** 바깥에 띄울 자리가 없는 사이드 패널은 다운로드 막대를 목록 아래에 둔다 */
  downloadInside?: boolean;
}

/** 새 디자인. 크기는 담는 쪽을 따른다 */
export default function NewDashboard({ data, view, downloadInside = false }: NewDashboardProps) {
  const { t, i18n } = useTranslation('dashboard');
  const { canUndo, hide, undo } = useUndoableHide(data.hideTasks, data.unhideTask);
  const tasks = toTasks(data.vods, data.assigns, data.quizzes);
  const now = new Date();
  const isNew = useNewMarks(data.seen, !data.isPending && !data.isError && view.screen !== 'settings');
  const downloading = downloadInside && data.download.activeUrl !== null;
  const undated = {
    tasks: toTasks(data.undated.vods, [], []),
    show: data.undated.show,
    toggle: data.undated.toggle,
  };

  const toggleFilterOption = (option: FilterOption) =>
    view.setFilter((prev) => toggleOption(prev, option.key, option.value));

  const common = {
    tasks,
    now,
    filter: view.filter,
    query: view.query,
    // 새로고침 중에는 보던 목록을 그대로 둔다
    isLoading: data.isPending && tasks.length === 0,
    isError: data.isError,
    row: { download: data.download, onHide: hide, openId: view.openId, onToggle: view.toggleOpen, isNew },
  };

  return (
    <div
      // CJK 는 keep-all 이면 띄어쓰기가 없는 문장이 줄바꿈되지 않아 한국어에만 쓴다
      className={`dotbugi-new relative flex h-full w-full flex-col overflow-hidden rounded-[inherit] bg-white text-left text-[14px] leading-[1.4] text-[#26211c] tabular-nums [color-scheme:light] ${i18n.language === 'ko' ? '[word-break:keep-all]' : ''} ${downloading ? '[&_main]:pb-[56px]' : ''}`}
    >
      {view.screen === 'settings' ? (
        <SettingsView data={data} onBack={() => view.setScreen('list')} />
      ) : (
        <>
          <Header
            screen={view.screen}
            onScreenChange={view.setScreen}
            onToggleSearch={view.toggleSearch}
            filterOpen={view.filterOpen}
            filterActive={hasFilter(view.filter)}
            onToggleFilter={view.toggleFilter}
            stale={isStaleData(data.remainingTime)}
            refreshing={data.isPending}
            onRefresh={data.handleRefresh}
            onSync={data.calendar.handleCalendarSync}
            onOpenSettings={() => view.setScreen('settings')}
          />
          {view.searching && (
            <div className="shrink-0 px-[16px] pb-[10px]">
              <input
                type="text"
                autoFocus
                aria-label={t('header.search')}
                value={view.query}
                placeholder={t('header.searchPlaceholder')}
                onChange={(e) => view.setQuery(e.target.value)}
                className="h-[40px] w-full rounded-[6px] border border-[#857c73] bg-white px-[12px] text-[14px] text-[#26211c]"
              />
            </div>
          )}
          {view.filterOpen ? (
            <FilterPanel tasks={tasks} filter={view.filter} onToggle={toggleFilterOption} undated={undated} />
          ) : (
            hasFilter(view.filter) && <ActiveFilters filter={view.filter} onToggle={toggleFilterOption} />
          )}
          {view.screen === 'list' ? (
            <ListView
              {...common}
              kind={view.kind}
              onKindChange={view.setKind}
              courseIds={data.seen.trackedIds}
              undated={undated}
            />
          ) : (
            <WeekView
              {...common}
              pick={view.pick}
              onPickChange={view.setPick}
              onShowList={() => view.setScreen('list')}
            />
          )}
          {(canUndo || downloading) && (
            <div className="absolute bottom-[58px] left-[12px] right-[12px] z-[3] grid gap-[6px]">
              {canUndo && <UndoToast onUndo={undo} />}
              {downloading && <DownloadToast {...data.download} />}
            </div>
          )}
        </>
      )}
    </div>
  );
}
