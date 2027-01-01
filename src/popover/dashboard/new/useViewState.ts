import { useEffect, useState } from 'react';

import type { TaskKind } from '@/lib/dashboardTasks';
import { EMPTY_FILTER, type TaskFilter } from '@/lib/taskFilters';

import type { MainScreen } from './Header';

/** shadow.css 의 dotbugi-found 가 끝나는 시간. 그 뒤에 목록을 다시 그려도 또 칠하지 않게 한다 */
const HIGHLIGHT_MS = 2500;

/** 새 대시보드의 보기 상태. 팝오버를 닫아도 남도록 내용보다 바깥에서 쓴다 */
export function useViewState(skippedViews = 0) {
  const [screen, setScreen] = useState<MainScreen | 'settings'>('list');
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [filter, setFilter] = useState<TaskFilter>(EMPTY_FILTER);
  const [kind, setKind] = useState<TaskKind | 'all'>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const [highlightUndated, setHighlightUndated] = useState(false);

  // 동기화 알림의 '보기': 다른 조건을 풀고 기한 없는 할 일만 보인다
  const [handledViews, setHandledViews] = useState(skippedViews);
  if (skippedViews !== handledViews) {
    setHandledViews(skippedViews);
    setScreen('list');
    setSearching(false);
    setQuery('');
    setFilterOpen(false);
    setFilter({ ...EMPTY_FILTER, due: ['undated'] });
    setKind('all');
    setHighlightUndated(true);
  }
  useEffect(() => {
    if (!highlightUndated) return;
    const timer = setTimeout(() => setHighlightUndated(false), HIGHLIGHT_MS);
    return () => clearTimeout(timer);
  }, [highlightUndated]);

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
    openId,
    highlightUndated,
    toggleOpen: (id: string) => setOpenId((prev) => (prev === id ? null : id)),
  };
}

export type ViewState = ReturnType<typeof useViewState>;
