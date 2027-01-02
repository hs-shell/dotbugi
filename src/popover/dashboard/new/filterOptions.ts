import type { TFunction } from 'i18next';

import type { Task } from '@/lib/dashboardTasks';
import type { TaskFilter } from '@/lib/taskFilters';

export interface FilterOption {
  key: keyof TaskFilter;
  value: TaskFilter[keyof TaskFilter][number];
  label: string;
}

export function filterGroups(tasks: Task[], t: TFunction): { name: string; options: FilterOption[] }[] {
  const courses = [...new Set(tasks.map((task) => task.courseTitle))].sort((a, b) => a.localeCompare(b));
  return [
    {
      name: t('dashboard:filter.course'),
      options: courses.map((value) => ({ key: 'courses', value, label: value })),
    },
    {
      name: t('dashboard:filter.due'),
      options: (['dated', 'undated'] as const).map((value) => ({
        key: 'due',
        value,
        label: t(`dashboard:filter.${value}`),
      })),
    },
    {
      name: t('dashboard:filter.status'),
      options: (['todo', 'done'] as const).map((value) => ({
        key: 'status',
        value,
        label: t(`dashboard:filter.${value}`),
      })),
    },
  ];
}

/** 고른 순서와 상관없이 과목·마감·상태 순으로. 목록에서 사라진 과목도 해제할 수 있게 남긴다 */
export function activeOptions(filter: TaskFilter, t: TFunction): FilterOption[] {
  return [
    ...filter.courses.map((value) => ({ key: 'courses' as const, value, label: value })),
    ...filter.due.map((value) => ({ key: 'due' as const, value, label: t(`dashboard:filter.${value}`) })),
    ...filter.status.map((value) => ({ key: 'status' as const, value, label: t(`dashboard:filter.${value}`) })),
  ];
}
