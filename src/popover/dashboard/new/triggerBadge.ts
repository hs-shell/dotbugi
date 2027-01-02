import type { DashboardData } from '@/hooks/useDashboard';
import { toTasks } from '@/lib/dashboardTasks';
import { taskTone, type TaskTone } from '@/lib/dueStatus';

type BadgeData = Pick<DashboardData, 'vods' | 'assigns' | 'quizzes' | 'taskCount' | 'isPending' | 'refreshTime'>;

/** 돋부기 버튼의 개수 배지. 아직 불러온 적이 없으면 "완료" 로 오해하지 않게 달지 않는다 */
export function triggerBadge(data: BadgeData, now: Date): { tone: TaskTone } | null {
  if (data.isPending || data.refreshTime === null) return null;
  if (data.taskCount === 0) return { tone: 'done' };
  const isSoon = toTasks(data.vods, data.assigns, data.quizzes).some((task) => taskTone(task, now) === 'soon');
  return { tone: isSoon ? 'soon' : 'left' };
}
