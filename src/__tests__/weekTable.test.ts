import { describe, expect, it } from 'vitest';

import { toTasks } from '@/lib/dashboardTasks';
import { buildWeekRows, countWeeks, groupByWeek, isPicked, MAX_WEEKS, NO_PICK, togglePick } from '@/lib/weekTable';

import { assign, NOW } from './dashboardFixtures';

const tasks = toTasks(
  [],
  [
    assign('done', '2026-10-14 22:00:00', { isSubmit: true }),
    assign('soon', '2026-10-14 23:00:00'),
    assign('finished', '2026-10-16 23:00:00', { isSubmit: true }),
    assign('yesterday', '2026-10-13 23:00:00'),
    assign('later', '2026-10-25 23:00:00'),
    assign('undated', null),
  ],
  []
);

const titles = (weeks: number, list = tasks) =>
  groupByWeek(list, NOW, weeks).map(({ key, tasks }) => [key, tasks.map((t) => t.title)]);

describe('countWeeks', () => {
  it('reaches the week of the last task and never goes below one', () => {
    expect(countWeeks(tasks, NOW)).toBe(2);
    expect(countWeeks([], NOW)).toBe(1);
    expect(countWeeks(toTasks([], [assign('yesterday', '2026-10-13 23:00:00')], []), NOW)).toBe(1);
  });

  it('does not grow without end for a far due date', () => {
    const far = toTasks([], [assign('far', '2099-12-31 23:59:00')], []);
    expect(countWeeks(far, NOW)).toBe(MAX_WEEKS);
    expect(titles(MAX_WEEKS, far).at(-1)).toEqual(['later', ['far']]);
  });
});

describe('buildWeekRows', () => {
  it('shows one mark per kind with the total count and the color of the remaining items', () => {
    const [row] = buildWeekRows(tasks, ['Database'], NOW, 2);
    expect(row.cells).toHaveLength(14);
    expect(row.cells[0]).toEqual([{ kind: 'assign', count: 2, tone: 'soon' }]);
    expect(row.cells[2]).toEqual([{ kind: 'assign', count: 1, tone: 'done' }]);
    expect(row.cells[1]).toEqual([]);
    expect(row.cells[11]).toEqual([{ kind: 'assign', count: 1, tone: 'left' }]);
  });
});

describe('groupByWeek', () => {
  it('keeps every task, by day with remaining ones first, and puts the rest after the weeks', () => {
    expect(titles(2)).toEqual([
      [0, ['soon', 'done', 'finished']],
      [1, ['later']],
      ['undated', ['undated']],
      ['expired', ['yesterday']],
    ]);
  });

  it('keeps an empty week as a place to move to', () => {
    const list = toTasks([], [assign('third', '2026-10-28 23:00:00')], []);
    expect(titles(countWeeks(list, NOW), list)).toEqual([
      [0, []],
      [1, []],
      [2, ['third']],
    ]);
  });
});

describe('week selection', () => {
  it('matches the picked day and course, and nothing without a pick', () => {
    const picked = (pick: typeof NO_PICK) => tasks.filter((t) => isPicked(t, pick, NOW)).map((t) => t.title);
    expect(picked({ day: 11, course: null })).toEqual(['later']);
    expect(picked({ day: 11, course: 'OS' })).toEqual([]);
    expect(picked({ day: null, course: 'Database' })).toHaveLength(tasks.length);
    expect(picked(NO_PICK)).toEqual([]);
  });

  it('clears the selection when the same spot is picked again', () => {
    const pick = { day: 1, course: null };
    expect(togglePick(NO_PICK, pick)).toEqual(pick);
    expect(togglePick(pick, { ...pick })).toEqual(NO_PICK);
  });
});
