import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { DashboardData } from '@/hooks/useDashboard';
import i18n from '@/i18n';
import NewDashboard from '@/popover/dashboard/new/NewDashboard';
import { useViewState } from '@/popover/dashboard/new/useViewState';

import { stubChromeStorage } from './renderHook';

vi.unmock('@/i18n');

const TASK = {
  courseId: '1',
  courseTitle: 'Database',
  prof: 'Kim',
  subject: 'Week 1',
  title: 'ERD design',
  url: 'https://learn.hansung.ac.kr/mod/assign/view.php?id=1',
  dueDate: '2099-01-01 23:59:00',
  isSubmit: false,
};

let root: Root;
let host: HTMLElement;

function Harness({ data }: { data: DashboardData }) {
  return <NewDashboard data={data} view={useViewState()} />;
}

const show = (loaded: { assigns?: (typeof TASK)[]; isPending?: boolean; isError?: boolean } & Partial<DashboardData>) =>
  act(async () => {
    const data = {
      vods: [],
      assigns: [],
      quizzes: [],
      seen: { trackedIds: [], pendingIds: new Set(), items: [] },
      undated: { vods: [], hiddenTasks: [], show: false, toggle: () => {} },
      hiddenTaskInfos: [],
      taskCount: 0,
      isPending: false,
      isError: false,
      remainingTime: 30,
      download: {},
      calendar: {},
      ...loaded,
    } as unknown as DashboardData;
    root.render(<Harness data={data} />);
  });

const skeleton = () => host.querySelector('[role="status"][aria-label="새로고침 중..."]');
const tabs = () => [...host.querySelectorAll('nav button')].map((b) => b.textContent);
const refresh = () => host.querySelector('[aria-busy]')!;
const week = () => [...host.querySelectorAll('button')].find((b) => b.textContent === '주간')!;

describe('loading skeleton', () => {
  beforeEach(async () => {
    vi.stubGlobal('chrome', stubChromeStorage({}).chromeStub);
    await i18n.changeLanguage('ko');
    host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  });

  it('is shown in both views while there is nothing to show, without numbers in the tabs', async () => {
    await show({ isPending: true });
    expect(skeleton()).toBeTruthy();
    expect(tabs()).toEqual(['전체', '강의', '과제', '퀴즈']);
    await act(async () => week().click());
    expect(skeleton()).toBeTruthy();
  });

  it('keeps the current list during a refresh and marks the refresh button', async () => {
    await show({ assigns: [TASK] });
    expect(refresh().getAttribute('aria-busy')).toBe('false');
    expect(refresh().querySelector('[data-stale]')).toBeTruthy();

    await show({ assigns: [TASK], isPending: true });
    expect(skeleton()).toBeNull();
    expect(host.textContent).toContain('ERD design');
    expect(tabs()[0]).toBe('전체1');
    expect(refresh().getAttribute('aria-busy')).toBe('true');
    expect(refresh().querySelector('[data-stale]')).toBeNull();
  });

  it('has the progress and a cancel button above it in both views', async () => {
    const cancelRefresh = vi.fn();
    const loading = { isPending: true, progress: { done: 3, total: 7, course: '운영체제' }, cancelRefresh };
    const check = () => {
      expect(skeleton()).toBeTruthy();
      expect(host.textContent).toContain('운영체제 조사 중');
      expect(host.textContent).toContain('7과목 중 3과목 완료');
      const bar = host.querySelector('[role="progressbar"]')!;
      expect([bar.getAttribute('aria-valuenow'), bar.getAttribute('aria-valuemax')]).toEqual(['3', '7']);
    };
    await show(loading);
    check();
    await act(async () => week().click());
    check();
    await act(async () => [...host.querySelectorAll('button')].find((b) => b.textContent === '취소')!.click());
    expect(cancelRefresh).toHaveBeenCalledOnce();

    await show({ ...loading, assigns: [TASK] });
    expect(host.querySelector('[role="progressbar"]')).toBeNull();
  });

  it('offers a refresh when the first load was cancelled', async () => {
    const handleRefresh = vi.fn();
    const seen = { trackedIds: ['1'], pendingIds: new Set<string>(), items: [] };
    await show({ refreshTime: null, seen, handleRefresh });
    expect(host.textContent).toContain('아직 불러온 과목이 없습니다');
    await act(async () => week().click());
    expect(host.textContent).toContain('아직 불러온 과목이 없습니다');
    await act(async () => [...host.querySelectorAll('button')].find((b) => b.textContent === '새로고침')!.click());
    expect(handleRefresh).toHaveBeenCalledOnce();

    await show({ refreshTime: 1000, seen });
    expect(host.textContent).not.toContain('아직 불러온 과목이 없습니다');
  });

  it('is gone once loading ends or fails', async () => {
    await show({ isPending: true });
    await show({});
    expect(skeleton()).toBeNull();
    expect(tabs()[0]).toBe('전체0');
    await show({ isError: true });
    expect(skeleton()).toBeNull();
    expect(host.querySelector('[role="alert"]')).toBeTruthy();
  });
});
