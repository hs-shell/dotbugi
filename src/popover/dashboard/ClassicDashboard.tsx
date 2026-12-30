import { useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { OctagonAlert } from 'lucide-react';

import { PopoverContent } from '@/components/ui/popover';
import { Spinner } from '@/components/ui/spinner';
import type { DashboardData } from '@/hooks/useDashboard';
import { useDashboardFilters } from '@/hooks/useDashboardFilters';
import { isAttended } from '@/lib/utils';
import { TAB_TYPE } from '@/types';

import AssignList from './components/AssignList';
import DashboardHeader from './components/DashboardHeader';
import QuizList from './components/QuizList';
import Setting from './components/Setting';
import TabNavigation from './components/TabNavigation';
import VodList from './components/VodList';

interface ClassicDashboardProps {
  data: DashboardData;
  /** 팝오버 위에 뜨는 알림 */
  bubbles: ReactNode;
}

/** 이전 디자인. 팝오버를 닫아도 탭·필터가 남도록 이 컴포넌트는 계속 마운트하고 내용만 여닫는다 */
export default function ClassicDashboard({ data, bubbles }: ClassicDashboardProps) {
  const { t } = useTranslation('common');
  const {
    vods: visibleVods,
    assigns: visibleAssigns,
    quizzes: visibleQuizzes,
    isPending,
    isError,
    remainingTime,
    handleRefresh,
    autoRefresh,
    setAutoRefreshMode,
    hideTask,
    hideTasks,
    unhideTask,
    hiddenTaskInfos,
    download: vodDownload,
    calendar,
  } = data;

  const [activeTab, setActiveTab] = useState<TAB_TYPE>(TAB_TYPE.VIDEO);
  const {
    searchTerm,
    setSearchTerm,
    isFilterOpen,
    setIsFilterOpen,
    filters,
    courseTitlesMap,
    filteredVods,
    filteredAssigns,
    filteredQuizzes,
    handleCourseTitleChange,
    handleAttendanceFilterChange,
    handleSubmitFilterChange,
    clearFilters,
  } = useDashboardFilters({ vods: visibleVods, assigns: visibleAssigns, quizzes: visibleQuizzes, activeTab });

  const hasIncomplete = useMemo(
    () => ({
      [TAB_TYPE.VIDEO]: visibleVods.some((v) => !isAttended(v.weeklyAttendance)),
      [TAB_TYPE.ASSIGN]: visibleAssigns.some((a) => !a.isSubmit),
      [TAB_TYPE.QUIZ]: visibleQuizzes.some((q) => !q.isSubmit),
    }),
    [visibleVods, visibleAssigns, visibleQuizzes]
  );

  const filterHandlers = {
    searchTerm,
    onSearchChange: setSearchTerm,
    filters,
    isFilterOpen,
    onFilterToggle: () => setIsFilterOpen((prev: boolean) => !prev),
    courseTitlesMap,
    onCourseTitleChange: handleCourseTitleChange,
    onAttendanceFilterChange: handleAttendanceFilterChange,
    onSubmitFilterChange: handleSubmitFilterChange,
    onClearFilters: clearFilters,
  };

  const headerActions = {
    remainingTime,
    isPending,
    onRefresh: handleRefresh,
    onOpenSetting: () => setActiveTab(TAB_TYPE.SETTING),
    isCalendarConnected: calendar.isCalendarConnected,
    onCalendarSync: calendar.handleCalendarSync,
  };

  return (
    // translate-x 대신 transform: v3 처럼 !important 로 enter 애니메이션의 zoom·slide 를 덮어 페이드인만 남긴다
    <PopoverContent
      className="bg-white rounded-3xl border-none shadow-2xl shadow-zinc-600 px-0 py-0 flex flex-col items-center justify-center w-[350px] h-[550px] [transform:translateX(-8px)]"
      side="top"
      sideOffset={8}
    >
      {bubbles}
      <DashboardHeader activeTab={activeTab} filter={filterHandlers} actions={headerActions} />
      <div className="grid grid-cols-1 bg-slate-100 opacity-100 w-full pl-4 pr-0 py-4 overflow-y-scroll overscroll-none h-[480px]">
        {isPending ? (
          <div className="flex justify-center items-center h-full">
            <Spinner className="h-8 w-8" />
          </div>
        ) : isError ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2">
            <OctagonAlert className="w-12 h-12 text-red-800" />
            <p className="py-4 text-2xl font-semibold text-red-800">{t('error.occurred')}</p>
            <p
              onClick={() => location.reload()}
              className="py-4 text-xl font-medium underline text-zinc-500 hover:text-zinc-950 hover:cursor-pointer transition-all duration-200"
            >
              {t('error.refreshPage')}
            </p>
          </div>
        ) : (
          <>
            {activeTab === 'VIDEO' && (
              <VodList courseData={filteredVods} onHideTask={hideTask} onHideTasks={hideTasks} download={vodDownload} />
            )}
            {activeTab === 'ASSIGN' && <AssignList courseData={filteredAssigns} onHideTask={hideTask} />}
            {activeTab === 'QUIZ' && <QuizList courseData={filteredQuizzes} onHideTask={hideTask} />}
            {activeTab === 'SETTING' && (
              <Setting
                isCalendarConnected={calendar.isCalendarConnected}
                onCalendarLogin={calendar.handleCalendarLogin}
                onCalendarLogout={calendar.handleCalendarLogout}
                hiddenTasks={hiddenTaskInfos}
                onUnhideTask={unhideTask}
                autoRefresh={autoRefresh}
                onAutoRefreshChange={(enabled) => setAutoRefreshMode(enabled ? 'on' : 'off')}
              />
            )}
          </>
        )}
      </div>
      <TabNavigation activeTab={activeTab} setActiveTab={setActiveTab} hasIncomplete={hasIncomplete} />
    </PopoverContent>
  );
}
