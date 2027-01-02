import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import i18n from '@/i18n';
import { recentAnnouncements, storeAnnouncements } from '@/lib/announcements';
import Announcements from '@/popover/dashboard/new/Announcements';
import type { Announcement } from '@/types';

import { NOW } from './dashboardFixtures';
import { stubChromeStorage } from './renderHook';

vi.unmock('@/i18n');

const notice = (title: string, date: string, courseId = '1'): Announcement => ({
  courseId,
  courseTitle: `Course ${courseId}`,
  title,
  url: `https://learn.hansung.ac.kr/mod/ubboard/article.php?id=1&bwid=${title}`,
  date,
});

describe('recentAnnouncements', () => {
  it('keeps seven days including today, newest first', () => {
    const list = [notice('old', '2026-10-07'), notice('edge', '2026-10-08'), notice('today', '2026-10-14')];
    expect(recentAnnouncements(list, NOW).map((a) => a.title)).toEqual(['today', 'edge']);
  });
});

describe('storeAnnouncements', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('replaces refreshed courses, keeps the others and drops untracked ones', () => {
    const store: Record<string, unknown> = {
      announcements: [notice('a', '2026-10-01', '1'), notice('b', '2026-10-01', '2'), notice('c', '2026-10-01', '3')],
    };
    vi.stubGlobal('chrome', stubChromeStorage(store).chromeStub);
    storeAnnouncements([notice('new', '2026-10-14', '1')], new Set(['1']), (id) => id !== '3');
    expect((store.announcements as Announcement[]).map((a) => a.title)).toEqual(['b', 'new']);
  });
});

describe('announcement line', () => {
  let root: Root;
  let host: HTMLElement;
  let emitChange: ReturnType<typeof stubChromeStorage>['emitChange'];

  const show = async (store: Record<string, unknown>) => {
    const stub = stubChromeStorage(store);
    emitChange = stub.emitChange;
    vi.stubGlobal('chrome', stub.chromeStub);
    await act(async () => root.render(<Announcements courseIds={['1']} now={NOW} />));
  };

  beforeEach(async () => {
    await i18n.changeLanguage('ko');
    host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  });

  it('starts as one line with the newest notice and opens to links with the day', async () => {
    await show({
      announcements: [notice('Room', '2026-10-13'), notice('Exam', '2026-10-14'), notice('Other', '2026-10-14', '9')],
    });
    const button = host.querySelector('button')!;
    expect(button.textContent).toBe('공지 2Course 1Exam');
    expect(host.querySelectorAll('a')).toHaveLength(0);

    await act(async () => button.click());
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect([...host.querySelectorAll('a')].map((a) => a.textContent)).toEqual(['Course 1Exam오늘', 'Course 1Room어제']);
    expect(host.querySelector('a')!.href).toContain('bwid=Exam');
  });

  it('is not there without recent notices', async () => {
    await show({ announcements: [notice('old', '2026-09-01')] });
    expect(host.innerHTML).toBe('');
  });

  it('follows the setting and new data', async () => {
    await show({ showAnnouncements: false, announcements: [notice('Exam', '2026-10-14')] });
    expect(host.innerHTML).toBe('');
    await emitChange({ showAnnouncements: { newValue: true } });
    expect(host.textContent).toContain('Exam');
    await emitChange({ announcements: { newValue: [notice('Moved', '2026-10-14')] } });
    expect(host.textContent).toContain('Moved');
  });
});
