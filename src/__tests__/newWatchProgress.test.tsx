import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import i18n from '@/i18n';
import { toTasks } from '@/lib/dashboardTasks';
import { watchPercent } from '@/lib/watchProgress';
import TaskRow from '@/popover/dashboard/new/TaskRow';
import type { Vod } from '@/types';

import { NOW, vod } from './dashboardFixtures';
import './renderHook';

vi.unmock('@/i18n');

let root: Root;
let container: HTMLDivElement;
const startAll = vi.fn();

beforeEach(async () => {
  await i18n.changeLanguage('ko');
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

async function openWeek(vods: Vod[]) {
  const [task] = toTasks(vods, [], []);
  const download = {
    activeUrl: null,
    percent: 0,
    batch: undefined,
    isSaved: () => false,
    start: vi.fn(),
    startAll,
    cancel: vi.fn(),
  };
  const props = { task, now: NOW, download, onHide: vi.fn(), openId: task.id, onToggle: vi.fn(), isNew: () => false };
  await act(async () => root.render(<TaskRow {...props} />));
}
const rows = () => [...container.querySelectorAll('a')].map((a) => a.textContent);
const attended = { isAttendance: 'O' };

describe('watchPercent', () => {
  it.each([
    ['15:12', '38:00', 40],
    ['0:30:00', '1:00:00', 50],
    ['50:00', '38:00', 100],
    ['00:00', '38:00', null],
    ['', '38:00', null],
    ['10:00', '', null],
    ['10:00', '00:00', null],
    ['-', '38:00', null],
  ])('%s of %s is %s', (watchedTime, requiredTime, percent) => {
    expect(watchPercent(vod('a', { watchedTime, requiredTime }))).toBe(percent);
  });
});

describe('videos of an opened week', () => {
  it('shows how much of a partly watched video was watched', async () => {
    await openWeek([vod('half', { watchedTime: '4:00', requiredTime: '10:00' }), vod('none')]);
    expect(rows()).toEqual(['half10:00시청 중 40%', 'none10:00미시청']);
    expect(container.querySelector<HTMLElement>('a [style]')!.style.background).toContain('40%');
  });

  it('leaves out attended videos but still downloads the whole week', async () => {
    const week = [vod('seen', attended), vod('left')];
    await openWeek(week);
    expect(rows()).toEqual(['left10:00미시청']);

    await act(async () =>
      container
        .querySelector('button')!
        .dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }))
    );
    await act(async () => document.querySelector<HTMLElement>('[role="menuitem"]')!.click());
    expect(startAll.mock.calls[0][0]).toHaveLength(2);
  });

  it('lists every video of a finished week', async () => {
    await openWeek([
      vod('one', { ...attended, weeklyAttendance: 'O' }),
      vod('two', { weeklyAttendance: 'O', watchedTime: '4:00', requiredTime: '10:00' }),
    ]);
    expect(rows()).toHaveLength(2);
  });

  it('lists every video when all are attended but the week is not', async () => {
    await openWeek([vod('one', attended), vod('two', attended)]);
    expect(rows()).toEqual(['one10:00출석', 'two10:00출석']);
  });
});
