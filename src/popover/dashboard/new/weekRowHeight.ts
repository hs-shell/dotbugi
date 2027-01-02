import type { WeekMark } from '@/lib/weekTable';

/** 표시 하나의 높이와 사이 간격 */
export const MARK_STEP = 23;
const FOLDED_HEIGHT = 29;
const OPEN_MIN_HEIGHT = 38;

export function weekRowHeight(cells: WeekMark[][], isOpen: boolean): number {
  if (!isOpen) return FOLDED_HEIGHT;
  return Math.max(OPEN_MIN_HEIGHT, Math.max(...cells.map((marks) => marks.length)) * MARK_STEP + 5);
}
