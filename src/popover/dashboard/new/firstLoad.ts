import type { DashboardData } from '@/hooks/useDashboard';

const hasItems = ({ vods, assigns, quizzes }: DashboardData) => vods.length + assigns.length + quizzes.length > 0;

/** 보여 줄 것이 없는 채로 불러오는 중. 목록 자리에 진행 상황이 나온다 */
export const isFirstLoad = (data: DashboardData) => data.isPending && !hasItems(data);

/** 한 번도 다 불러온 적이 없다 (처음 불러오다 취소함) */
export const isNotLoaded = (data: DashboardData) =>
  !data.isPending && !data.isError && !hasItems(data) && data.refreshTime === null && data.seen.trackedIds.length > 0;

/** 목록 자리에 진행 상황이 보이는 동안에는 같은 내용의 알림을 뺀다 */
export const noticesBesideList = (data: DashboardData) =>
  isFirstLoad(data) ? data.notifications.filter((n) => n.messageKey !== 'refreshing') : data.notifications;
