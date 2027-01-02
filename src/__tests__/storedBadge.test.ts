import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import { storedBadge } from '@/lib/storedBadge';

import { assign, NOW, vod } from './dashboardFixtures';

const base = {
  trackedCourseIds: ['1'],
  lastRequestTime: '1000',
  vod: [vod('a'), vod('b'), vod('free', { range: null, subject: 'Free' })],
  assign: [assign('soon', '2026-10-15 12:00:00'), assign('done', '2026-10-20 12:00:00', { isSubmit: true })],
  quiz: [],
};

describe('storedBadge', () => {
  // 표시 기간 필터는 지금 시각을 직접 읽는다
  beforeAll(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
  });
  afterAll(() => vi.useRealTimers());

  it('counts a lecture week once and each unsubmitted item', () => {
    expect(storedBadge(base, NOW)).toEqual({ count: 2, tone: 'soon' });
  });

  it('includes lectures without a period only when the setting is on', () => {
    expect(storedBadge({ ...base, showUndatedVods: true }, NOW)?.count).toBe(3);
  });

  it('leaves out hidden, untracked and past items', () => {
    const data = {
      ...base,
      hiddenTaskUrls: [assign('soon', null).url],
      assign: [...base.assign, assign('other', null, { courseId: '2' }), assign('past', '2026-10-01 00:00:00')],
    };
    expect(storedBadge(data, NOW)?.count).toBe(1);
  });

  it('has no badge before the first load', () => {
    expect(storedBadge({ ...base, lastRequestTime: undefined }, NOW)).toBeNull();
  });
});
