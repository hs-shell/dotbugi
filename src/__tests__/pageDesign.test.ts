import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { removeAutoRefreshBanner, renderAutoRefreshBanner } from '@/lib/autoRefreshBanner';
import { injectBadgesIntoDOM } from '@/lib/courseStatus/badge';
import { highlightCurrentWeek } from '@/lib/courseStatus/currentWeek';
import { hideStatusBar, showStatusBar } from '@/lib/courseStatus/statusBar';
import { startPageDesign } from '@/lib/pageDesign';
import type { Assign, Vod } from '@/types';

type Listener = (changes: Record<string, { newValue: unknown }>) => void;
const listeners: Listener[] = [];
const switchDesign = (design: string) => listeners.forEach((l) => l({ design: { newValue: design } }));

const LMS = 'https://learn.hansung.ac.kr/mod';
const DAY = 24 * 60 * 60 * 1000;
const after = (ms: number) => new Date(Date.now() + ms).toISOString();

beforeAll(async () => {
  vi.stubGlobal('chrome', {
    runtime: {},
    storage: {
      local: { get: (_keys: string[], cb: (r: object) => void) => cb({}), set: vi.fn() },
      onChanged: { addListener: (l: Listener) => listeners.push(l) },
    },
  });
  await startPageDesign();
});

beforeEach(() => {
  hideStatusBar();
  removeAutoRefreshBanner();
  switchDesign('new');
  document.body.innerHTML = '';
});

const badges = () => [...document.querySelectorAll<HTMLElement>('[data-dotbugi-status]')];

function renderActivities() {
  document.body.innerHTML = `<ul>${[1, 2]
    .map(
      (id) =>
        `<li class="modtype_vod"><div class="activityinstance"><a href="${LMS}/vod/view.php?id=${id}"><span class="instancename">v${id}</span></a></div></li>`
    )
    .join(
      ''
    )}<li class="modtype_assign"><div class="activityinstance"><a href="${LMS}/assign/view.php?id=3"><span class="instancename">a</span></a></div></li></ul>`;
  const vod = (id: number, over: Partial<Vod>) =>
    ({ url: `${LMS}/vod/view.php?id=${id}`, isAttendance: 'X', range: '', ...over }) as Vod;
  injectBadgesIntoDOM(
    [vod(1, { watchedTime: '04:00', requiredTime: '10:00' }), vod(2, { isAttendance: 'O' })],
    [{ url: `${LMS}/assign/view.php?id=3`, isSubmit: false, dueDate: after(2 * 60 * 60 * 1000 + 60_000) } as Assign],
    [],
    new Set()
  );
}

describe('activity tags in the new design', () => {
  it('shows square tags with progress and time left, and marks only urgent ones wine', () => {
    renderActivities();
    const [watching, attended, urgent] = badges();

    expect(watching.textContent).toBe('courseStatus.tag.watching{percent:40}');
    expect(watching.querySelector<HTMLElement>('[aria-hidden] > span')!.style.width).toBe('40%');
    expect(attended.textContent).toBe('courseStatus.tag.attended');
    expect(urgent.textContent).toBe('courseStatus.tag.assignTodo · courseStatus.tag.hoursLeft{hours:2}');
    expect(urgent.style.background).toBe('rgb(123, 47, 49)');
    expect(watching.style.borderRadius).toBe('');
  });

  it('redraws the tags already on the page when the design changes', () => {
    renderActivities();
    switchDesign('classic');
    expect(badges()).toHaveLength(3);
    expect(badges()[1].textContent).toBe('courseStatus.vod.completed');
    expect(badges()[1].style.borderRadius).toBe('9999px');

    switchDesign('new');
    expect(badges()).toHaveLength(3);
    expect(badges()[1].textContent).toBe('courseStatus.tag.attended');
  });
});

describe('course status banner in the new design', () => {
  const bar = () => document.getElementById('dotbugi-status-bar');

  it('keeps the failure banner until retry is pressed', () => {
    vi.useFakeTimers();
    const retry = vi.fn();
    showStatusBar('error', retry);
    vi.advanceTimersByTime(10_000);

    expect(bar()!.textContent).toBe('courseStatus.banner.failedcourseStatus.banner.titlecourseStatus.banner.retry');
    bar()!.querySelector('button')!.click();
    expect(retry).toHaveBeenCalledOnce();
    vi.useRealTimers();
  });

  it('removes the success banner after two seconds', () => {
    vi.useFakeTimers();
    showStatusBar('success');
    vi.advanceTimersByTime(2000);
    expect(bar()).toBeNull();
    vi.useRealTimers();
  });

  it('rebuilds a visible banner in the other design', () => {
    showStatusBar('loading');
    expect(bar()!.getAttribute('role')).toBe('status');
    switchDesign('classic');
    expect(bar()!.textContent).toBe('courseStatus.bar.loading');
    expect(document.querySelectorAll('#dotbugi-status-bar')).toHaveLength(1);
  });
});

describe('page elements that follow the design', () => {
  it('turns the auto refresh bar into a floating message that leaves the page in place', () => {
    const onRefresh = vi.fn();
    renderAutoRefreshBanner(null, 'idle', onRefresh);
    const banner = () => document.getElementById('dotbugi-auto-refresh-banner')!;
    const buttons = () => [...banner().querySelectorAll('button')];
    expect(banner().style.left).toBe('50%');
    expect(document.body.style.marginTop).toBe('');
    expect(banner().textContent).toContain('autoRefresh.banner.notLoaded');
    buttons()[0].click();
    expect(onRefresh).toHaveBeenCalledOnce();

    switchDesign('classic');
    expect(banner().style.background).toBe('rgb(255, 251, 235)');
    expect(document.body.style.marginTop).toBe('36px');
    switchDesign('new');
    expect(document.body.style.marginTop).toBe('');
    expect(document.querySelectorAll('#dotbugi-auto-refresh-banner')).toHaveLength(1);

    buttons()[1].click();
    expect(banner()).toBeNull();
    expect(vi.mocked(chrome.storage.local.set).mock.lastCall![0]).toEqual({
      autoRefreshOffHiddenUntil: new Date().setHours(24, 0, 0, 0),
    });
  });

  it('switches the current week marker and scroll button wording', () => {
    const month = new Date().getMonth() + 1;
    const [from, to] = [new Date(Date.now() - DAY), new Date(Date.now() + DAY)];
    document.body.innerHTML = `<div class="course_box_current"></div><ul><li id="section-1">
      <h3 class="sectionname"><span>1 [${from.getMonth() + 1 || month}월 ${from.getDate()}일 - ${to.getMonth() + 1}월 ${to.getDate()}일]</span></h3>
      <div class="content"></div></li></ul>`;
    highlightCurrentWeek();
    const marker = () => document.querySelector('[data-dotbugi-current-week]')!.textContent;
    const button = () => document.getElementById('dotbugi-scroll-current-week')!.textContent;

    expect([marker(), button()]).toEqual(['courseStatus.tag.thisWeek', 'courseStatus.tag.goToThisWeek']);
    switchDesign('classic');
    expect([marker(), button()]).toEqual(['courseStatus.currentWeek', 'courseStatus.goToCurrentWeek']);
  });
});
