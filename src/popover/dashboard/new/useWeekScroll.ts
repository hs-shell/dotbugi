import { useRef, useState } from 'react';

import { WEEK_DAYS } from '@/lib/dueStatus';

/** 목록에 붙는 주 제목의 높이 */
export const HEADING_HEIGHT = 36;

const behavior = (): ScrollBehavior =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

/** 주간 표(가로)와 아래 목록(세로)의 스크롤을 맞춘다. 목록은 거르지 않고 자리만 옮긴다 */
export function useWeekScroll(weeks: number) {
  const tableRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLElement>(null);
  // 옮겨 갈 주. 스크롤이 끝나기 전에 화살표를 또 눌러도 그다음 주로 간다. 표를 손으로 밀면 주 중간(소수)일 수 있다
  const [position, setPosition] = useState(0);
  // 보고 있는 쪽을 넓힌다
  const [isTableWide, setIsTableWide] = useState(false);
  // 화살표나 날짜로 옮기는 동안에는 서로 따라가지 않는다. 사용자가 직접 움직인 쪽만 따라간다
  const movedByUserRef = useRef<'table' | 'list' | null>(null);

  const moveTable = (week: number) => {
    const table = tableRef.current;
    setPosition(week);
    // 표 안의 폭은 과목 칸 + 한 주 폭 × 주 수라서, 넘치는 폭을 나누면 한 주 폭이 된다
    if (table && weeks > 1)
      table.scrollTo({
        left: ((table.scrollWidth - table.clientWidth) / (weeks - 1)) * week,
        behavior: behavior(),
      });
  };

  const moveList = (selector: string, gap = 0) => {
    const list = listRef.current;
    const target = list?.querySelector<HTMLElement>(selector);
    if (list && target) list.scrollTo({ top: target.offsetTop - gap, behavior: behavior() });
  };

  return {
    tableRef,
    listRef,
    position,
    isTableWide,
    setIsTableWide,
    goToWeek: (week: number) => {
      setIsTableWide(true);
      movedByUserRef.current = null;
      moveTable(week);
      moveList(`[data-week="${week}"]`);
    },
    goToTask: (index: number, week: number) => {
      movedByUserRef.current = null;
      moveTable(week);
      moveList(`[data-index="${index}"]`, HEADING_HEIGHT);
    },
    onUserScroll: (part: 'table' | 'list') => {
      movedByUserRef.current = part;
    },
    onTableScroll: (firstDay: number) => {
      if (movedByUserRef.current === 'table') setPosition(firstDay / WEEK_DAYS);
    },
    onListScroll: () => {
      const list = listRef.current;
      if (!list || movedByUserRef.current !== 'list') return;
      setIsTableWide(false);
      const passed = [...list.querySelectorAll<HTMLElement>('[data-week]')].filter(
        (section) => section.offsetTop <= list.scrollTop + HEADING_HEIGHT
      );
      const week = Number(passed.at(-1)?.dataset.week ?? 0);
      if (week !== position) moveTable(week);
    },
  };
}
