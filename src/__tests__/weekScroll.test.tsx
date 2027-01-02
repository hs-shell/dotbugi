import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import i18n from '@/i18n';
import { toTasks } from '@/lib/dashboardTasks';
import { EMPTY_FILTER } from '@/lib/taskFilters';
import type { WeekMark } from '@/lib/weekTable';
import type { TaskRowActions } from '@/popover/dashboard/new/TaskRow';
import WeekMarks from '@/popover/dashboard/new/WeekMarks';
import WeekView from '@/popover/dashboard/new/WeekView';

import { assign, NOW, vod } from './dashboardFixtures';

vi.unmock('@/i18n');

const WEEK = 238;
const SECTION = 300;
const tasks = toTasks(
  [],
  [
    assign('first', '2026-10-15 23:00:00'),
    assign('second', '2026-10-22 23:00:00'),
    assign('third', '2026-10-30 23:00:00'),
  ],
  []
);
const row = { download: {}, onHide: () => {}, openId: null, onToggle: () => {}, isNew: () => false };

let root: Root;
let host: HTMLDivElement;
const scrolls: { el: Element; to: ScrollToOptions }[] = [];

// jsdom 은 배치를 계산하지 않으므로 표는 한 주에 238px, 목록은 한 주에 300px 로 흉내 낸다
beforeEach(async () => {
  await i18n.changeLanguage('en');
  scrolls.length = 0;
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(326);
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(326 + WEEK * 2);
  vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (this: HTMLElement) {
    if (this.dataset.index !== undefined) return Number(this.dataset.index) * SECTION + 36;
    return Number(this.dataset.week ?? 0) * SECTION;
  });
  Element.prototype.scrollTo = function (this: Element, to: ScrollToOptions) {
    scrolls.push({ el: this, to });
    if (to.left !== undefined) this.scrollLeft = to.left;
    if (to.top !== undefined) this.scrollTop = to.top;
    this.dispatchEvent(new Event('scroll', { bubbles: true }));
  } as typeof Element.prototype.scrollTo;
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  await render();
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const render = (query = '', shownTasks = tasks, inSidePanel = false) =>
  act(async () =>
    root.render(
      <WeekView
        tasks={shownTasks}
        now={NOW}
        filter={EMPTY_FILTER}
        query={query}
        isLoading={false}
        isError={false}
        row={row as unknown as TaskRowActions}
        inSidePanel={inSidePanel}
      />
    )
  );
const button = (label: string) => host.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
const click = (label: string) => act(async () => button(label).click());
const list = () => host.querySelector('main')!;
const table = () => host.querySelector('.snap-x')!;
const position = () => ({ table: table().scrollLeft / WEEK, list: list().scrollTop });
const shown = () => ['first', 'second', 'third'].filter((title) => list().textContent!.includes(title));

describe('moving between weeks', () => {
  it('scrolls the table and the list and keeps every task', async () => {
    expect(button('Go to the previous week').disabled).toBe(true);
    await click('Go to the next week');
    expect(position()).toEqual({ table: 1, list: SECTION });
    await click('Go to the next week');
    expect(position()).toEqual({ table: 2, list: SECTION * 2 });
    expect(button('Go to the next week').disabled).toBe(true);
    await click('Go to the previous week');
    expect(position()).toEqual({ table: 1, list: SECTION });
    expect(shown()).toEqual(['first', 'second', 'third']);
  });

  it('goes on to the week after when the arrow is clicked again before the scroll ends', async () => {
    Element.prototype.scrollTo = () => {};
    await click('Go to the next week');
    await click('Go to the next week');
    expect(button('Go to the next week').disabled).toBe(true);
  });

  it('keeps the target week when an arrow is pressed while the table is still moving', async () => {
    Element.prototype.scrollTo = () => {};
    await click('Go to the next week');
    await act(async () => {
      button('Go to the next week').dispatchEvent(new Event('pointerdown', { bubbles: true }));
      table().scrollLeft = WEEK * 0.3;
      table().dispatchEvent(new Event('scroll', { bubbles: true }));
    });
    await click('Go to the next week');
    expect(button('Go to the next week').disabled).toBe(true);
  });

  it('moves from where the user left the table', async () => {
    await act(async () => {
      table().dispatchEvent(new WheelEvent('wheel', { bubbles: true }));
      table().scrollLeft = WEEK * 1.5;
      table().dispatchEvent(new Event('scroll', { bubbles: true }));
    });
    await click('Go to the previous week');
    expect(position().table).toBe(1);
  });

  it('moves the table when the user scrolls the list', async () => {
    const wheelTo = (top: number) =>
      act(async () => {
        list().dispatchEvent(new WheelEvent('wheel', { bubbles: true }));
        list().scrollTop = top;
        list().dispatchEvent(new Event('scroll', { bubbles: true }));
      });
    await wheelTo(SECTION + 20);
    expect(table().scrollLeft).toBe(WEEK);
    await wheelTo(0);
    expect(table().scrollLeft).toBe(0);
    expect(scrolls.every(({ el }) => el === table())).toBe(true);
  });

  it('scrolls to the picked day and tints its tasks without hiding the others', async () => {
    await click('Friday, October 30');
    expect(position()).toEqual({ table: 2, list: SECTION * 2 });
    const tinted = [...list().querySelectorAll('[data-index]')].filter((el) => el.className.includes('bg-'));
    expect(tinted.map((el) => el.textContent)).toEqual([expect.stringContaining('third')]);
    expect(shown()).toEqual(['first', 'second', 'third']);
  });

  it('names the weeks and leaves out empty ones only while searching', async () => {
    const headings = () => [...list().querySelectorAll('h2')].map((h) => h.textContent);
    expect(headings()).toEqual(['This week', 'Next week (10/21 – 10/27)', 'In 2 weeks (10/28 – 11/3)']);
    await render('third');
    expect(headings()).toEqual(['In 2 weeks (10/28 – 11/3)']);
    await render('nothing like this');
    expect(list().textContent).toBe('No matching tasks');
  });
});

describe('giving room to the part in use', () => {
  const rowHeights = () => [...table().querySelectorAll<HTMLElement>('[data-course]')].map((el) => el.style.height);
  const several = toTasks(
    [vod('lecture', { courseTitle: 'Networks', range: '2026-10-12 00:00:00 ~ 2026-10-16 23:59:59' })],
    [
      assign('first', '2026-10-15 23:00:00'),
      assign('report', '2026-10-16 23:59:00', { courseTitle: 'Networks' }),
      assign('essay', '2026-10-16 23:59:00', { courseTitle: 'Networks' }),
    ],
    []
  );
  const wheel = (el: Element) => act(async () => void el.dispatchEvent(new WheelEvent('wheel', { bubbles: true })));

  beforeEach(() => render('', several));

  it('opens the table while it is used and folds it again for the list', async () => {
    expect(rowHeights()).toEqual(['29px', '29px']);
    await wheel(table());
    expect(rowHeights()).toEqual(['38px', '51px']);
    await wheel(list());
    await act(async () => void list().dispatchEvent(new Event('scroll', { bubbles: true })));
    expect(rowHeights()).toEqual(['29px', '29px']);
  });

  it('opens the table with the arrows', async () => {
    await render();
    await click('Go to the next week');
    expect(rowHeights()).toEqual(['38px']);
    await act(async () => list().click());
    expect(rowHeights()).toEqual(['29px']);
  });

  it('opens only the row of the picked cell and closes it when picked again', async () => {
    const cell = () => table().querySelector<HTMLButtonElement>('button[aria-label^="Networks Friday, October 16"]')!;
    await act(async () => cell().click());
    expect(rowHeights()).toEqual(['29px', '51px']);
    await act(async () => cell().click());
    expect(rowHeights()).toEqual(['29px', '29px']);
  });

  it('sizes open rows by the week in view', async () => {
    await render('', [...several, ...tasks]);
    await wheel(table());
    expect(rowHeights()).toEqual(['38px', '51px']);
    await click('Go to the next week');
    expect(rowHeights()).toEqual(['38px', '38px']);
  });

  it('keeps the table open in the side panel', async () => {
    await render('', several, true);
    expect(rowHeights()).toEqual(['38px', '51px']);
  });

  it('skips days and cells without tasks when moving with Tab', () => {
    const labels = [...table().querySelectorAll<HTMLButtonElement>('button:not(:disabled)')]
      .filter((el) => el.tabIndex === 0)
      .map((el) => el.getAttribute('aria-label') ?? el.textContent);
    expect(labels).toEqual([
      'Thursday, October 15',
      'Friday, October 16',
      'Database',
      'Database Thursday, October 15 Assignment 1',
      'Networks',
      expect.stringMatching(/^Networks Friday, October 16/),
    ]);
  });

  it('counts everything stacked in a folded cell', () => {
    expect([...table().querySelectorAll('[data-total]')].map((el) => el.textContent)).toEqual(['3']);
  });
});

describe('WeekMarks', () => {
  it('keeps the most urgent mark in front while folded', async () => {
    const marks: WeekMark[] = [
      { kind: 'vod', count: 1, tone: 'done' },
      { kind: 'assign', count: 1, tone: 'left' },
      { kind: 'quiz', count: 1, tone: 'soon' },
    ];
    await act(async () => root.render(<WeekMarks marks={marks} isOpen={false} />));
    const layers = [...host.querySelectorAll<HTMLElement>('[data-mark]')];
    layers.sort((a, b) => Number(b.style.zIndex) - Number(a.style.zIndex));
    expect(layers.map((el) => el.dataset.mark)).toEqual(['quiz', 'assign', 'vod']);
  });
});
