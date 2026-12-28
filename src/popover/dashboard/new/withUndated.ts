import type { DashboardData } from '@/hooks/useDashboard';
import { toTasks } from '@/lib/dashboardTasks';

/** 설정이 켜져 있으면 새 디자인에만 기한 없는 강의를 합친다. 이전 디자인과 캘린더는 원래 데이터를 그대로 쓴다 */
export function withUndated(data: DashboardData): DashboardData {
  const { undated } = data;
  if (!undated.show) return data;
  return {
    ...data,
    vods: [...data.vods, ...undated.vods],
    hiddenTaskInfos: [...data.hiddenTaskInfos, ...undated.hiddenTasks],
    taskCount: data.taskCount + toTasks(undated.vods, [], []).filter((task) => !task.done).length,
  };
}
