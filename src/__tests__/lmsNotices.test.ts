import { describe, expect, it } from 'vitest';

import ko from '@/i18n/locales/ko/common.json';
import { toNoticeText } from '@/popover/dashboard/new/noticeText';
import { triggerBadge } from '@/popover/dashboard/new/triggerBadge';
import type { Assign } from '@/types';

const KEYS = [
  'refreshing',
  'refreshSuccess',
  'autoRefresh.banner.error',
  'courses.adding',
  'courses.added',
  'courses.removed',
  'calendar.syncing',
  'calendar.syncSuccess',
  'calendar.syncNoNew',
  'calendar.syncPartial',
  'calendar.syncFailed',
  'calendar.tokenExpired',
  ...['started', 'done', 'cancelled', 'busy', 'failed', 'encrypted', 'unsupported', 'allDone', 'partial'].map(
    (k) => `vodDownload.${k}`
  ),
];

describe('new design notice wording', () => {
  it('maps every notice the dashboard can push to existing copy', () => {
    for (const messageKey of KEYS) {
      const { key } = toNoticeText({ id: '1', type: 'success', messageKey });
      expect(ko.notice).toHaveProperty(key.replace('notice.', ''));
    }
  });

  it('adds up the total for a partially failed sync', () => {
    const text = toNoticeText({
      id: '1',
      type: 'warning',
      messageKey: 'calendar.syncPartial',
      messageParams: { added: 4, failed: 1 },
    });
    expect(text).toEqual({ tag: 'failed', key: 'notice.eventsPartial', params: { added: 4, failed: 1, total: 5 } });
  });
});

describe('Dotbugi button badge', () => {
  const now = new Date(2026, 2, 15, 12, 0);
  const data = (dueDate: string, over: object = {}) => ({
    vods: [],
    quizzes: [],
    assigns: [{ isSubmit: false, dueDate, title: 'a', courseId: '1' } as Assign],
    taskCount: 1,
    isPending: false,
    refreshTime: 1,
    ...over,
  });

  it('is wine only when something is due within 24 hours', () => {
    expect(triggerBadge(data('2026-03-16 11:00'), now)).toEqual({ tone: 'soon' });
    expect(triggerBadge(data('2026-03-20 11:00'), now)).toEqual({ tone: 'left' });
    expect(triggerBadge(data('2026-03-20 11:00', { taskCount: 0 }), now)).toEqual({ tone: 'done' });
  });

  it('is absent while loading or before anything was loaded', () => {
    expect(triggerBadge(data('2026-03-16 11:00', { isPending: true }), now)).toBeNull();
    expect(triggerBadge(data('2026-03-16 11:00', { refreshTime: null, taskCount: 0 }), now)).toBeNull();
  });
});
