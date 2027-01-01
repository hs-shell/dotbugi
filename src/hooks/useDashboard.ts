import { useMemo, useState } from 'react';

import { useCalendarConnection } from '@/hooks/useCalendarConnection';
import { useDesignSetting } from '@/hooks/useDesignSetting';
import { useHiddenTasks } from '@/hooks/useHiddenTasks';
import { useNotifications } from '@/hooks/useNotifications';
import { useRefreshNotice } from '@/hooks/useRefreshNotice';
import { useTrackedCourseData } from '@/hooks/useTrackedCourseData';
import { useUndatedSetting } from '@/hooks/useUndatedSetting';
import { useVodDownload } from '@/hooks/useVodDownload';
import { toTasks } from '@/lib/dashboardTasks';
import { countTasks } from '@/lib/countTasks';
import { saveShowUndated } from '@/lib/undatedSetting';

interface DashboardOptions {
  /** 강좌 목록이 있는 문서. 없으면 지금 페이지 */
  coursesDocument?: Document;
  /** LMS 화면 상단의 자동 새로고침 배너를 띄울지 (사이드 패널은 LMS 화면이 아니다) */
  pageBanner?: boolean;
}

/** 대시보드의 화면 밖 상태. 디자인을 바꿔도 다시 불러오지 않도록 두 화면보다 위에서 한 번만 쓴다 */
export function useDashboard({ coursesDocument, pageBanner = true }: DashboardOptions = {}) {
  const notifications = useNotifications();
  const courseData = useTrackedCourseData(notifications, coursesDocument);
  const { vods, assigns, quizzes, isPending, isError, remainingTime, refreshCourseData } = courseData;
  const { autoRefresh, autoRefreshMode, setAutoRefreshMode, progress, cancelRefresh } = courseData;
  const { refreshTime, trackedCourses, pendingCourseIds } = courseData;

  // 새 항목 표시의 기준 (useNewMarks). 숨김·기한 설정으로 거르기 전 목록이다
  const seen = useMemo(
    () => ({
      trackedIds: trackedCourses.map((c) => c.courseId),
      pendingIds: pendingCourseIds,
      items: [...vods, ...assigns, ...quizzes],
    }),
    [trackedCourses, pendingCourseIds, vods, assigns, quizzes]
  );

  const { hiddenUrls, hideTask, hideTasks, unhideTask, isHidden } = useHiddenTasks();

  // 숨긴 태스크 필터링
  // 기한 없는 강의는 따로 둔다. vods 를 쓰는 이전 디자인·캘린더·개수는 설정과 상관없이 기한 있는 강의만 본다
  const visibleVods = useMemo(() => vods.filter((v) => v.range !== null && !isHidden(v.url)), [vods, isHidden]);
  const undatedVods = useMemo(() => vods.filter((v) => v.range === null && !isHidden(v.url)), [vods, isHidden]);
  const visibleAssigns = useMemo(() => assigns.filter((a) => !isHidden(a.url)), [assigns, isHidden]);
  const visibleQuizzes = useMemo(() => quizzes.filter((q) => !isHidden(q.url)), [quizzes, isHidden]);

  // 설정에서 숨긴 태스크 목록 표시용
  const hiddenTaskInfos = useMemo(() => {
    const all = [
      ...vods.filter((v) => v.range !== null).map((v) => ({ url: v.url, title: v.title, courseTitle: v.courseTitle })),
      ...assigns.map((a) => ({ url: a.url, title: a.title, courseTitle: a.courseTitle })),
      ...quizzes.map((q) => ({ url: q.url, title: q.title, courseTitle: q.courseTitle })),
    ];
    return all.filter((item) => hiddenUrls.has(item.url));
  }, [vods, assigns, quizzes, hiddenUrls]);

  const hiddenUndatedInfos = useMemo(
    () =>
      vods
        .filter((v) => v.range === null && hiddenUrls.has(v.url))
        .map((v) => ({ url: v.url, title: v.title, courseTitle: v.courseTitle })),
    [vods, hiddenUrls]
  );

  const showUndated = useUndatedSetting();

  const isClassic = useDesignSetting() === 'classic';
  const download = useVodDownload(notifications.pushNotification, isClassic);

  // 새 디자인은 대시보드 버튼 위에 알린다 (AutoRefreshOff)
  useRefreshNotice(courseData, notifications, pageBanner && isClassic);

  // 캘린더에 넣을 날짜가 없어 동기화에서 빠지는 할 일. 화면에 보이는 것만 센다
  const [skippedViews, setSkippedViews] = useState(0);
  const undatedCount = useMemo(
    () =>
      toTasks(showUndated && !isClassic ? undatedVods : [], visibleAssigns, visibleQuizzes).filter(
        (task) => !task.done && !task.due
      ).length,
    [showUndated, isClassic, undatedVods, visibleAssigns, visibleQuizzes]
  );
  const calendar = useCalendarConnection(notifications, visibleVods, visibleAssigns, visibleQuizzes, {
    count: undatedCount,
    onView: isClassic ? undefined : () => setSkippedViews((n) => n + 1),
  });

  const taskCount = useMemo(
    () => countTasks(visibleVods, visibleAssigns, visibleQuizzes),
    [visibleVods, visibleAssigns, visibleQuizzes]
  );

  const handleRefresh = () => {
    if (isPending) return;
    refreshCourseData();
  };

  return {
    vods: visibleVods,
    assigns: visibleAssigns,
    quizzes: visibleQuizzes,
    isPending,
    isError,
    remainingTime,
    refreshTime,
    handleRefresh,
    autoRefresh,
    autoRefreshMode,
    setAutoRefreshMode,
    progress,
    cancelRefresh,
    hideTask,
    hideTasks,
    unhideTask,
    hiddenTaskInfos,
    taskCount,
    seen,
    // 새 디자인만 쓴다 (withUndated)
    undated: {
      vods: undatedVods,
      hiddenTasks: hiddenUndatedInfos,
      show: showUndated,
      toggle: () => saveShowUndated(!showUndated),
    },
    download,
    calendar,
    /** 동기화에서 빠진 할 일을 보려고 누른 횟수. 늘어나면 새 디자인이 그 목록을 연다 (useViewState) */
    skippedViews,
    notifications: notifications.notifications,
    dismissNotification: notifications.dismissNotification,
  };
}

export type DashboardData = ReturnType<typeof useDashboard>;
