import { describe, expect, it } from 'vitest';

import { toTasks } from '@/lib/dashboardTasks';
import { dayOffset, taskTone } from '@/lib/dueStatus';
import { countByKind, EMPTY_FILTER, filterTasks, searchTasks, toggleOption } from '@/lib/taskFilters';
import { groupByDeadline } from '@/lib/taskGroups';

import { assign, NOW, vod } from './dashboardFixtures';

const titles = (tasks: { title: string }[]) => tasks.map((task) => task.title);

describe('toTasks', () => {
  it('turns a VOD week group into one task with unwatched videos first', () => {
    const [task, ...rest] = toTasks([vod('seen', { isAttendance: 'o' }), vod('unseen')], [], []);
    expect(rest).toEqual([]);
    expect(task).toMatchObject({ kind: 'vod', title: 'Week 7', done: false });
    expect(titles(task.videos)).toEqual(['unseen', 'seen']);
    expect(task.urls).toHaveLength(2);
  });

  it('sorts by deadline and keeps undated items last', () => {
    const tasks = toTasks(
      [],
      [assign('none', null), assign('late', '2026-10-20 23:59:00'), assign('soon', '2026-10-14 22:00:00')],
      []
    );
    expect(titles(tasks)).toEqual(['soon', 'late', 'none']);
  });
});

describe('due status', () => {
  const tone = (dueDate: string | null, isSubmit = false) =>
    taskTone(toTasks([], [assign('a', dueDate, { isSubmit })], [])[0], NOW);

  it('marks only unfinished items due within 24 hours as soon', () => {
    expect(tone('2026-10-15 19:29:00')).toBe('soon');
    expect(tone('2026-10-15 19:30:00')).toBe('left');
    expect(tone('2026-10-14 19:00:00')).toBe('left');
    expect(tone(null)).toBe('left');
    expect(tone('2026-10-14 22:00:00', true)).toBe('done');
  });

  it('counts calendar days, not 24 hour spans', () => {
    expect(dayOffset(toTasks([], [assign('a', '2026-10-15 00:10:00')], [])[0], NOW)).toBe(1);
  });
});

describe('groupByDeadline', () => {
  it('groups by day and keeps expired, later and undated items', () => {
    const tasks = toTasks(
      [],
      [
        assign('expired', '2026-10-14 10:00:00'),
        assign('today', '2026-10-14 22:00:00'),
        assign('sixth', '2026-10-20 10:00:00'),
        assign('later', '2026-10-21 10:00:00'),
        assign('undated', null),
      ],
      []
    );
    expect(groupByDeadline(tasks, NOW).map((g) => [g.key, titles(g.tasks)])).toEqual([
      ['expired', ['expired']],
      [0, ['today']],
      [6, ['sixth']],
      ['later', ['later']],
      ['undated', ['undated']],
    ]);
  });
});

describe('filtering', () => {
  const tasks = toTasks(
    [vod('Heap lecture')],
    [assign('ERD', null, { courseTitle: 'OS' }), assign('Report', '2026-10-15 10:00:00', { isSubmit: true })],
    []
  );

  it('applies course, due and status options together', () => {
    let filter = toggleOption(EMPTY_FILTER, 'courses', 'Database');
    filter = toggleOption(filter, 'due', 'dated');
    filter = toggleOption(filter, 'status', 'todo');
    expect(titles(filterTasks(tasks, filter))).toEqual(['Week 7']);
    expect(toggleOption(filter, 'status', 'todo').status).toEqual([]);
  });

  it('searches titles, course names and video names without case', () => {
    expect(titles(searchTasks(tasks, ' heap '))).toEqual(['Week 7']);
    expect(titles(searchTasks(tasks, 'os'))).toEqual(['ERD']);
  });

  it('counts remaining items per kind, or finished ones when only done is selected', () => {
    expect(countByKind(tasks, EMPTY_FILTER)).toEqual({ all: 2, vod: 1, assign: 1, quiz: 0 });
    expect(countByKind(tasks, toggleOption(EMPTY_FILTER, 'status', 'done'))).toEqual({
      all: 1,
      vod: 0,
      assign: 1,
      quiz: 0,
    });
  });
});
