import { useState } from 'react';

import type { TaskKind } from '@/lib/dashboardTasks';
import { EMPTY_FILTER, type TaskFilter } from '@/lib/taskFilters';
import type { WeekPick } from '@/lib/weekTable';

import type { MainScreen } from './Header';

/** 새 대시보드의 보기 상태. 팝오버를 닫아도 남도록 내용보다 바깥에서 쓴다 */
export function useViewState() {
  const [screen, setScreen] = useState<MainScreen | 'settings'>('list');
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [filter, setFilter] = useState<TaskFilter>(EMPTY_FILTER);
  const [kind, setKind] = useState<TaskKind | 'all'>('all');
  // 주간 보기는 오늘을 고른 상태로 시작한다
  const [pick, setPick] = useState<WeekPick>({ day: 0, course: null });
  const [openId, setOpenId] = useState<string | null>(null);

  return {
    screen,
    setScreen,
    searching,
    toggleSearch: () => {
      setSearching((prev) => !prev);
      setQuery('');
    },
    query,
    setQuery,
    filterOpen,
    toggleFilter: () => setFilterOpen((prev) => !prev),
    filter,
    setFilter,
    kind,
    setKind,
    pick,
    setPick,
    openId,
    toggleOpen: (id: string) => setOpenId((prev) => (prev === id ? null : id)),
  };
}

export type ViewState = ReturnType<typeof useViewState>;
