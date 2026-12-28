import { describe, expect, it } from 'vitest';

import { toTasks } from '@/lib/dashboardTasks';
import { buildWeekRows, countOutOfWeek, NO_PICK, pickWeekTasks, togglePick } from '@/lib/weekTable';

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

describe('buildWeekRows', () => {
  it('shows one mark per kind with the total count and the color of the remaining items', () => {
    const [row] = buildWeekRows(tasks, ['Database'], NOW);
    expect(row.cells).toHaveLength(7);
    expect(row.cells[0]).toEqual([{ kind: 'assign', count: 2, tone: 'soon' }]);
    expect(row.cells[2]).toEqual([{ kind: 'assign', count: 1, tone: 'done' }]);
    expect(row.cells[1]).toEqual([]);
  });
});

describe('week selection', () => {
  it('lists the picked day with remaining items first', () => {
    expect(pickWeekTasks(tasks, { day: 0, course: null }, NOW).map((t) => t.title)).toEqual(['soon', 'done']);
    expect(pickWeekTasks(tasks, NO_PICK, NOW).map((t) => t.title)).toEqual(['soon', 'done', 'finished']);
    expect(pickWeekTasks(tasks, { day: null, course: 'OS' }, NOW)).toEqual([]);
  });

  it('clears the selection when the same spot is picked again', () => {
    const pick = { day: 1, course: null };
    expect(togglePick(NO_PICK, pick)).toEqual(pick);
    expect(togglePick(pick, { ...pick })).toEqual(NO_PICK);
  });

  it('counts remaining items the table cannot hold', () => {
    expect(countOutOfWeek(tasks, NOW)).toEqual({ expired: 1, later: 1, undated: 1 });
  });
});
