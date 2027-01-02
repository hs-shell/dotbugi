import { act, type ReactNode } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import Dashboard from '@/popover/dashboard/Dashboard';
import type { Notification } from '@/popover/dashboard/components/NotificationBubble';

const courseData = vi.hoisted(() => ({
  current: { isPending: false, isError: false, refreshTime: 1000 as number | null, cancelledAt: 0, autoRefresh: true },
}));

const setAutoRefreshMode = vi.hoisted(() => vi.fn());

vi.mock('@/hooks/useCourseData', () => ({
  useCourseData: () => ({
    vods: [],
    assigns: [],
    quizzes: [],
    remainingTime: 0,
    refreshCourseData: vi.fn(),
    loadInitialData: vi.fn(),
    addCourseData: vi.fn(),
    removeCourseData: vi.fn(),
    pendingCourseIds: new Set(),
    setAutoRefreshMode,
    ...courseData.current,
  }),
}));
vi.mock('@/hooks/useGetCourses', () => ({
  useGetCourses: () => ({ trackedCourses: [], trackedCourseIds: [], isInitialized: true }),
}));
vi.mock('@/hooks/useHiddenTasks', () => ({ useHiddenTasks: () => ({ hiddenUrls: new Set(), isHidden: () => false }) }));
vi.mock('@/hooks/useVodDownload', () => ({ useVodDownload: () => ({}) }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('@/popover/dashboard/components/StickyPopoverTrigger', () => ({
  default: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
vi.mock('@/popover/dashboard/components/NotificationBubble', () => ({
  default: ({ notifications }: { notifications: Notification[] }) => <output>{JSON.stringify(notifications)}</output>,
}));
vi.mock('@/popover/dashboard/components/InfoBubble', () => ({ default: () => null }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
let container: HTMLDivElement;

async function renderWith(state: Partial<typeof courseData.current>) {
  courseData.current = { ...courseData.current, ...state };
  await act(async () => root.render(<Dashboard />));
}

// 알림이 하나도 없으면 NotificationBubble 이 렌더되지 않으므로, 호출 인자가 아니라 DOM 에 남은 내용을 읽는다
const summary = () =>
  (JSON.parse(container.querySelector('output')?.textContent ?? '[]') as Notification[]).map(
    ({ type, messageKey, autoDismiss }) => ({ type, messageKey, autoDismiss })
  );

beforeEach(() => {
  vi.stubGlobal('chrome', {
    storage: {
      local: {
        // 알림은 설정을 읽은 뒤에 그린다
        get: vi.fn((_keys: unknown, cb: (result: unknown) => void) => cb({ design: 'classic' })),
        set: vi.fn(),
        remove: vi.fn(),
      },
      onChanged: { addListener: vi.fn(), removeListener: vi.fn() },
    },
  });
  courseData.current = { isPending: false, isError: false, refreshTime: 1000, cancelledAt: 0, autoRefresh: true };
  container = document.createElement('div');
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  vi.unstubAllGlobals();
});

describe('Dashboard refresh notification', () => {
  async function startRefresh() {
    await renderWith({});
    await renderWith({ isPending: true });
    expect(summary()).toEqual([{ type: 'loading', messageKey: 'refreshing', autoDismiss: undefined }]);
  }

  it('shows an auto-dismissing error notice when the refresh fails', async () => {
    await startRefresh();
    await renderWith({ isPending: false, isError: true });
    expect(summary()).toEqual([{ type: 'error', messageKey: 'autoRefresh.banner.error', autoDismiss: true }]);
  });

  it('shows the success notice when the refresh time changes', async () => {
    await startRefresh();
    await renderWith({ isPending: false, refreshTime: 2000 });
    expect(summary()).toEqual([{ type: 'success', messageKey: 'refreshSuccess', autoDismiss: true }]);
  });

  it('dismisses the notice when the refresh is aborted', async () => {
    await startRefresh();
    await renderWith({ isPending: false });
    expect(summary()).toEqual([]);
  });

  it('says it was cancelled, without a pause when auto refresh is off', async () => {
    await startRefresh();
    await renderWith({ isPending: false, cancelledAt: 5000 });
    expect(summary()).toEqual([{ type: 'warning', messageKey: 'refreshCancelled', autoDismiss: true }]);
    expect(container.textContent).toContain('autoRefresh.pauseToday');

    await renderWith({ autoRefresh: false });
    await renderWith({ isPending: true });
    await renderWith({ isPending: false, cancelledAt: 6000 });
    expect(summary().at(-1)).toEqual({ type: 'warning', messageKey: 'refreshCancelledManual', autoDismiss: true });
  });

  it('adds no notice when the refresh time or error state changes without a refresh', async () => {
    await renderWith({});
    await renderWith({ refreshTime: 2000 });
    await renderWith({ isError: true });
    expect(summary()).toEqual([]);
  });
});
