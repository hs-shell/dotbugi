import { useMemo } from 'react';

import { useCalendarConnection } from '@/hooks/useCalendarConnection';
import { useHiddenTasks } from '@/hooks/useHiddenTasks';
import { useNotifications } from '@/hooks/useNotifications';
import { useRefreshNotice } from '@/hooks/useRefreshNotice';
import { useTrackedCourseData } from '@/hooks/useTrackedCourseData';
import { useVodDownload } from '@/hooks/useVodDownload';
import { makeVodGroupKey } from '@/lib/generateKey';
import { isAttended } from '@/lib/utils';

/** 대시보드의 화면 밖 상태. 디자인을 바꿔도 다시 불러오지 않도록 두 화면보다 위에서 한 번만 쓴다 */
export function useDashboard() {
  const notifications = useNotifications();
  const courseData = useTrackedCourseData(notifications);
  const { vods, assigns, quizzes, isPending, isError, remainingTime, refreshCourseData, autoRefresh, setAutoRefresh } =
    courseData;
  const { refreshTime } = courseData;

  const { hiddenUrls, hideTask, hideTasks, unhideTask, isHidden } = useHiddenTasks();

  // 숨긴 태스크 필터링
  const visibleVods = useMemo(() => vods.filter((v) => !isHidden(v.url)), [vods, isHidden]);
  const visibleAssigns = useMemo(() => assigns.filter((a) => !isHidden(a.url)), [assigns, isHidden]);
  const visibleQuizzes = useMemo(() => quizzes.filter((q) => !isHidden(q.url)), [quizzes, isHidden]);

  // 설정에서 숨긴 태스크 목록 표시용
  const hiddenTaskInfos = useMemo(() => {
    const all = [
      ...vods.map((v) => ({ url: v.url, title: v.title, courseTitle: v.courseTitle })),
      ...assigns.map((a) => ({ url: a.url, title: a.title, courseTitle: a.courseTitle })),
      ...quizzes.map((q) => ({ url: q.url, title: q.title, courseTitle: q.courseTitle })),
    ];
    return all.filter((item) => hiddenUrls.has(item.url));
  }, [vods, assigns, quizzes, hiddenUrls]);

  const download = useVodDownload(notifications.pushNotification);

  useRefreshNotice(courseData, notifications);

  const calendar = useCalendarConnection(notifications, visibleVods, visibleAssigns, visibleQuizzes);

  const taskCount = useMemo(() => {
    const unattendedGroups = new Set<string>();
    for (const v of visibleVods) {
      if (!isAttended(v.weeklyAttendance)) {
        unattendedGroups.add(makeVodGroupKey(v.courseId, v.subject, v.range));
      }
    }
    const unsubmittedAssigns = visibleAssigns.filter((a) => !a.isSubmit).length;
    const unsubmittedQuizzes = visibleQuizzes.filter((q) => !q.isSubmit).length;
    return unattendedGroups.size + unsubmittedAssigns + unsubmittedQuizzes;
  }, [visibleVods, visibleAssigns, visibleQuizzes]);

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
    setAutoRefresh,
    hideTask,
    hideTasks,
    unhideTask,
    hiddenTaskInfos,
    taskCount,
    download,
    calendar,
    notifications: notifications.notifications,
    dismissNotification: notifications.dismissNotification,
  };
}

export type DashboardData = ReturnType<typeof useDashboard>;
